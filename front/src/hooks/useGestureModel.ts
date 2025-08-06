// hooks/useGestureModel.ts

import { useEffect, useRef, useState, useCallback } from "react";

export interface GestureResult {
	className: string;
	confidence: number;
	bbox: number[];
}

export interface HandBoundingBox {
	x1: number;
	y1: number;
	x2: number;
	y2: number;
}

export function useGestureModel(modelPath: string) {
	const [ready, setReady] = useState(false);
	const [error, setError] = useState<string | null>(null);
	const [loading, setLoading] = useState(false);
	const sessionRef = useRef<any>(null);
	const ortRef = useRef<any>(null);
	const initializingRef = useRef(false);
	const readyRef = useRef(false);

	// 🔥 무한 호출 방지를 위한 플래그
	const isInferringRef = useRef(false);

	useEffect(() => {
		readyRef.current = ready;
	}, [ready]);

	useEffect(() => {
		let isMounted = true;

		const initModel = async () => {
			if (initializingRef.current) {
				console.log("⚠️ 이미 초기화 중입니다");
				return;
			}

			initializingRef.current = true;
			setLoading(true);
			setError(null);
			setReady(false);
			readyRef.current = false;

			try {
				console.log("🔄 ONNX Runtime 모델 초기화 시작...");
				let ort = (window as any).ort;

				if (!ort) {
					console.log("📦 ONNX Runtime 로딩 중...");
					const script = document.createElement("script");
					script.src = "https://cdn.jsdelivr.net/npm/onnxruntime-web@1.16.3/dist/ort.min.js";
					document.head.appendChild(script);

					await new Promise((resolve, reject) => {
						const timeout = setTimeout(() => {
							reject(new Error("ONNX Runtime 로딩 타임아웃"));
						}, 10000);

						const checkOrt = () => {
							if ((window as any).ort) {
								clearTimeout(timeout);
								ort = (window as any).ort;
								console.log("✅ ONNX Runtime 로드 완료");
								resolve(ort);
							} else {
								setTimeout(checkOrt, 100);
							}
						};

						script.onload = checkOrt;
						script.onerror = () => {
							clearTimeout(timeout);
							reject(new Error("ONNX Runtime 스크립트 로드 실패"));
						};
					});
				}

				ortRef.current = ort;

				if (!ort?.InferenceSession?.create) {
					throw new Error("InferenceSession.create 메서드를 찾을 수 없습니다");
				}

				try {
					ort.env.wasm.simd = true;
					ort.env.wasm.numThreads = 1;
					ort.env.wasm.wasmPaths = "https://cdn.jsdelivr.net/npm/onnxruntime-web@1.16.3/dist/";
				} catch (envError) {
					console.warn("⚠️ 환경 설정 실패:", envError);
				}

				console.log(`🚀 모델 로딩: ${modelPath}`);
				const sessionOptions = {
					executionProviders: ["wasm"],
					graphOptimizationLevel: "all",
				};

				const session = await ort.InferenceSession.create(modelPath, sessionOptions);

				if (isMounted) {
					sessionRef.current = session;
					console.log("🎉 세션 저장 완료:", !!sessionRef.current);
					console.log("📋 Input names:", session.inputNames);
					console.log("📋 Output names:", session.outputNames);

					setReady(true);
					readyRef.current = true;
					setError(null);
					console.log("✅ 모델 초기화 완료 - ready: true");
				}
			} catch (error) {
				const errorMessage = error instanceof Error ? error.message : String(error);
				console.error("💥 모델 초기화 실패:", errorMessage);
				if (isMounted) {
					setError(errorMessage);
					setReady(false);
					readyRef.current = false;
				}
			} finally {
				if (isMounted) {
					setLoading(false);
				}
				initializingRef.current = false;
			}
		};

		initModel();

		return () => {
			isMounted = false;
			if (sessionRef.current) {
				try {
					sessionRef.current.release?.();
					console.log("🗑️ 세션 해제 완료");
				} catch (e) {
					console.warn("세션 해제 중 오류:", e);
				}
				sessionRef.current = null;
			}
			initializingRef.current = false;
		};
	}, [modelPath]);

	useEffect(() => {
		console.log("📊 useGestureModel 상태 업데이트:", {
			ready,
			error: !!error,
			loading,
			hasSession: !!sessionRef.current,
			hasOrt: !!ortRef.current,
		});
	}, [ready, error, loading]);

	const infer = useCallback(
		async (imageData: ImageData, handBbox?: HandBoundingBox, landmarks?: any[]): Promise<GestureResult[]> => {
			// 🔥 이미 추론 중이면 스킵
			if (isInferringRef.current) {
				console.warn("🛑 추론 실행 중이므로 스킵합니다");
				return [];
			}

			// 🔥 기본 조건 체크
			if (loading || !readyRef.current || !sessionRef.current || !ortRef.current) {
				console.warn("⚠️ 모델이 준비되지 않음");
				return [];
			}

			// 🔥 추론 시작 플래그 설정
			isInferringRef.current = true;

			try {
				console.log("🎯 추론 실행 시작...");

				// 🔥 landmarks가 있으면 마스킹, handBbox만 있으면 크롭, 둘 다 없으면 전체 이미지
				const tensor =
					landmarks && handBbox
						? await preprocessHandImageWithMask(imageData, handBbox, landmarks, ortRef.current)
						: handBbox
						? await preprocessHandImage(imageData, handBbox, ortRef.current)
						: await preprocessImage(imageData, ortRef.current);

				const inputName = sessionRef.current.inputNames[0];
				const feeds = { [inputName]: tensor };
				const results = await sessionRef.current.run(feeds);
				const outputName = sessionRef.current.outputNames[0];
				const output = results[outputName];

				const detections = postprocess(output.data as Float32Array, output.dims as number[]);
				console.log("🎯 추론 완료:", detections.length, "개 검출");
				return detections;
			} catch (error) {
				console.error("❌ 추론 중 오류:", error);
				return [];
			} finally {
				// 🔥 추론 완료 플래그 해제
				isInferringRef.current = false;
			}
		},
		[loading]
	);

	return {
		ready,
		error,
		loading,
		infer,
		hasSession: !!sessionRef.current,
		hasOrt: !!ortRef.current,
	};
}
// 🔥 손 영역 마스킹이 적용된 전처리 함수
async function preprocessHandImageWithMask(imageData: ImageData, bbox: HandBoundingBox, landmarks: any[], ort: any) {
	try {
		console.log("✂️ 손 영역 마스킹 시작:", bbox);

		// 원본 이미지를 캔버스에 그리기
		const sourceCanvas = document.createElement("canvas");
		const sourceCtx = sourceCanvas.getContext("2d")!;
		sourceCanvas.width = imageData.width;
		sourceCanvas.height = imageData.height;
		sourceCtx.putImageData(imageData, 0, 0);

		// 손 영역 크롭
		const handWidth = Math.max(1, bbox.x2 - bbox.x1);
		const handHeight = Math.max(1, bbox.y2 - bbox.y1);

		const cropCanvas = document.createElement("canvas");
		const cropCtx = cropCanvas.getContext("2d")!;
		cropCanvas.width = handWidth;
		cropCanvas.height = handHeight;

		cropCtx.drawImage(sourceCanvas, bbox.x1, bbox.y1, handWidth, handHeight, 0, 0, handWidth, handHeight);

		// 🔥 손 마스크 생성
		const maskCanvas = document.createElement("canvas");
		const maskCtx = maskCanvas.getContext("2d")!;
		maskCanvas.width = handWidth;
		maskCanvas.height = handHeight;

		// 배경을 검은색으로 채우기
		maskCtx.fillStyle = "black";
		maskCtx.fillRect(0, 0, handWidth, handHeight);

		// 손 영역을 흰색으로 채우기
		maskCtx.fillStyle = "white";
		maskCtx.beginPath();

		// MediaPipe landmarks로 손 모양 그리기
		const relativePoints = landmarks.map((lm) => [lm.x * imageData.width - bbox.x1, lm.y * imageData.height - bbox.y1]);

		// 첫 번째 점으로 이동
		if (relativePoints.length > 0) {
			maskCtx.moveTo(relativePoints[0][0], relativePoints[0][1]);
			// 모든 점을 연결하여 손 모양 그리기
			for (let i = 1; i < relativePoints.length; i++) {
				maskCtx.lineTo(relativePoints[i][0], relativePoints[i][1]);
			}
			maskCtx.closePath();
			maskCtx.fill();
		}

		// 🔥 마스킹된 이미지 생성
		const maskedCanvas = document.createElement("canvas");
		const maskedCtx = maskedCanvas.getContext("2d")!;
		maskedCanvas.width = handWidth;
		maskedCanvas.height = handHeight;

		// 원본 이미지 그리기
		maskedCtx.drawImage(cropCanvas, 0, 0);

		// 마스크 적용
		maskedCtx.globalCompositeOperation = "destination-in";
		maskedCtx.drawImage(maskCanvas, 0, 0);

		// 640x640으로 리사이즈
		const finalCanvas = document.createElement("canvas");
		const finalCtx = finalCanvas.getContext("2d")!;
		finalCanvas.width = 640;
		finalCanvas.height = 640;

		// 배경을 검은색으로 채우기
		finalCtx.fillStyle = "black";
		finalCtx.fillRect(0, 0, 640, 640);

		// 마스킹된 손 이미지를 그리기
		finalCtx.drawImage(maskedCanvas, 0, 0, handWidth, handHeight, 0, 0, 640, 640);

		const resizedImageData = finalCtx.getImageData(0, 0, 640, 640);

		// RGB 채널별로 정규화
		const input = new Float32Array(3 * 640 * 640);
		for (let i = 0; i < 640 * 640; i++) {
			input[i] = resizedImageData.data[i * 4] / 255.0; // R
			input[640 * 640 + i] = resizedImageData.data[i * 4 + 1] / 255.0; // G
			input[2 * 640 * 640 + i] = resizedImageData.data[i * 4 + 2] / 255.0; // B
		}

		console.log("✅ 손 영역 마스킹 완료");
		return new ort.Tensor("float32", input, [1, 3, 640, 640]);
	} catch (error) {
		console.error("❌ 손 영역 마스킹 오류:", error);
		throw error;
	}
}

// 🔥 간단한 convex hull 계산 함수
function calculateConvexHull(points: number[][]): number[][] {
	// Graham scan 알고리즘의 단순화된 버전
	if (points.length < 3) return points;

	// 가장 아래쪽 점 찾기
	let bottom = 0;
	for (let i = 1; i < points.length; i++) {
		if (points[i][1] > points[bottom][1] || (points[i][1] === points[bottom][1] && points[i][0] < points[bottom][0])) {
			bottom = i;
		}
	}

	// 각도순으로 정렬 (간단한 버전)
	const center = points[bottom];
	const sorted = points
		.filter((_, i) => i !== bottom)
		.sort((a, b) => {
			const angleA = Math.atan2(a[1] - center[1], a[0] - center[0]);
			const angleB = Math.atan2(b[1] - center[1], b[0] - center[0]);
			return angleA - angleB;
		});

	return [center, ...sorted];
}

// 기존 전체 이미지 전처리 함수
async function preprocessImage(imageData: ImageData, ort: any) {
	try {
		const { width, height } = imageData;
		const canvas = document.createElement("canvas");
		const ctx = canvas.getContext("2d")!;
		canvas.width = 640;
		canvas.height = 640;

		const tempCanvas = document.createElement("canvas");
		const tempCtx = tempCanvas.getContext("2d")!;
		tempCanvas.width = width;
		tempCanvas.height = height;
		tempCtx.putImageData(imageData, 0, 0);

		ctx.drawImage(tempCanvas, 0, 0, width, height, 0, 0, 640, 640);
		const resizedImageData = ctx.getImageData(0, 0, 640, 640);

		const input = new Float32Array(3 * 640 * 640);
		for (let i = 0; i < 640 * 640; i++) {
			input[i] = resizedImageData.data[i * 4] / 255.0; // R
			input[640 * 640 + i] = resizedImageData.data[i * 4 + 1] / 255.0; // G
			input[2 * 640 * 640 + i] = resizedImageData.data[i * 4 + 2] / 255.0; // B
		}

		return new ort.Tensor("float32", input, [1, 3, 640, 640]);
	} catch (error) {
		console.error("❌ 전체 이미지 전처리 오류:", error);
		throw error;
	}
}

function postprocess(output: Float32Array, outputShape: number[]): GestureResult[] {
	console.log("📐 출력 형태:", outputShape);
	const results: GestureResult[] = [];
	const [batchSize, numFeatures, numBoxes] = outputShape; // [1, 14, 8400]

	const confThreshold = 0.001;
	const numClasses = numFeatures - 4; // 10개 클래스

	for (let i = 0; i < numBoxes; i++) {
		let centerX = output[0 * numBoxes + i];
		let centerY = output[1 * numBoxes + i];
		let width = output[2 * numBoxes + i];
		let height = output[3 * numBoxes + i];

		// 픽셀 단위면 정규화
		if (centerX > 1 || centerY > 1) {
			centerX /= 640;
			centerY /= 640;
			width /= 640;
			height /= 640;
		}

		const classProbs: number[] = [];
		for (let j = 4; j < numFeatures; j++) {
			classProbs.push(output[j * numBoxes + i]);
		}

		let maxProb = Math.max(...classProbs);
		let classId = classProbs.indexOf(maxProb);

		if (maxProb > confThreshold) {
			const x1 = Math.max(0, centerX - width / 2);
			const y1 = Math.max(0, centerY - height / 2);
			const x2 = Math.min(1, centerX + width / 2);
			const y2 = Math.min(1, centerY + height / 2);

			results.push({
				className: getClassName(classId),
				confidence: maxProb,
				bbox: [x1, y1, x2, y2],
			});

			console.log(`✅ 검출: ${getClassName(classId)} (${(maxProb * 100).toFixed(3)}%)`);
		}
	}

	return applyNMS(results, 0.45);
}

function applyNMS(boxes: GestureResult[], iouThreshold: number): GestureResult[] {
	if (boxes.length === 0) return [];

	boxes.sort((a, b) => b.confidence - a.confidence);
	const keep: GestureResult[] = [];
	const suppressed = new Array(boxes.length).fill(false);

	for (let i = 0; i < boxes.length; i++) {
		if (suppressed[i]) continue;
		keep.push(boxes[i]);

		for (let j = i + 1; j < boxes.length; j++) {
			if (suppressed[j]) continue;
			const iou = calculateIoU(boxes[i].bbox, boxes[j].bbox);
			if (iou > iouThreshold) {
				suppressed[j] = true;
			}
		}
	}

	return keep;
}

function calculateIoU(box1: number[], box2: number[]): number {
	const [x1_1, y1_1, x2_1, y2_1] = box1;
	const [x1_2, y1_2, x2_2, y2_2] = box2;

	const x1_i = Math.max(x1_1, x1_2);
	const y1_i = Math.max(y1_1, y1_2);
	const x2_i = Math.min(x2_1, x2_2);
	const y2_i = Math.min(y2_1, y2_2);

	if (x2_i <= x1_i || y2_i <= y1_i) {
		return 0.0;
	}

	const intersection = (x2_i - x1_i) * (y2_i - y1_i);
	const area1 = (x2_1 - x1_1) * (y2_1 - y1_1);
	const area2 = (x2_2 - x1_2) * (y2_2 - y1_2);
	const union = area1 + area2 - intersection;

	return intersection / union;
}

function getClassName(classId: number): string {
	const classNames = ["one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];
	return classNames[classId] || `class_${classId}`;
}
