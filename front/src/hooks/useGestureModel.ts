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
	const [fps, setFps] = useState(0); // 🔥 FPS 상태 추가

	const sessionRef = useRef<any>(null);
	const ortRef = useRef<any>(null);
	const initializingRef = useRef(false);
	const readyRef = useRef(false);
	const isInferringRef = useRef(false);

	// 🔥 FPS 측정을 위한 ref들
	const frameCountRef = useRef(0);
	const lastTimeRef = useRef(Date.now());
	const fpsUpdateIntervalRef = useRef<NodeJS.Timeout>();

	useEffect(() => {
		readyRef.current = ready;
	}, [ready]);

	// 🔥 FPS 업데이트 interval 설정
	useEffect(() => {
		fpsUpdateIntervalRef.current = setInterval(() => {
			const now = Date.now();
			const elapsed = (now - lastTimeRef.current) / 1000; // 초 단위

			if (elapsed > 0) {
				const currentFps = frameCountRef.current / elapsed;
				setFps(Math.round(currentFps * 10) / 10); // 소수점 1자리까지

				// 리셋
				frameCountRef.current = 0;
				lastTimeRef.current = now;
			}
		}, 1000); // 1초마다 FPS 업데이트

		return () => {
			if (fpsUpdateIntervalRef.current) {
				clearInterval(fpsUpdateIntervalRef.current);
			}
		};
	}, []);

	useEffect(() => {
		let isMounted = true;

		const initModel = async () => {
			if (initializingRef.current) {
				return;
			}

			initializingRef.current = true;
			setLoading(true);
			setError(null);
			setReady(false);
			readyRef.current = false;

			try {
				let ort = (window as any).ort;

				if (!ort) {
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

					// CPU 코어 수 감지해서 최적 스레드 수 설정
					const numCores = navigator.hardwareConcurrency || 4;
					ort.env.wasm.numThreads = Math.min(numCores, 4); // 최대 4개 스레드
					// ort.env.wasm.numThreads = 1; // 최대 4개 스레드
					ort.env.wasm.wasmPaths = "https://cdn.jsdelivr.net/npm/onnxruntime-web@1.16.3/dist/";
					ort.env.wasm.proxy = false;
				} catch (envError) {
					console.warn("⚠️ 환경 설정 실패:", envError);
				}

				const sessionOptions = {
					// executionProviders: ["cpu"],
					executionProviders: ["wasm"],
					graphOptimizationLevel: "all", // 모든 최적화 활성화
					enableCpuMemArena: false, // 메모리 사용량 최적화
					enableMemPattern: false, // 메모리 패턴 최적화
					executionMode: "parallel", // 병렬 실행 모드
				};

				const session = await ort.InferenceSession.create(modelPath, sessionOptions);
				console.log("crossOriginIsolated:", crossOriginIsolated);

				console.log("SharedArrayBuffer:", typeof SharedArrayBuffer !== "undefined");

				console.log("ort.env.wasm.numThreads:", ort.env.wasm.numThreads);

				console.log("ort.env.wasm.simd:", ort.env.wasm.simd);
				if (isMounted) {
					sessionRef.current = session;
					setReady(true);
					readyRef.current = true;
					setError(null);
				}
			} catch (error) {
				const errorMessage = error instanceof Error ? error.message : String(error);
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
				} catch (e) {
					console.warn("세션 해제 중 오류:", e);
				}
				sessionRef.current = null;
			}
			initializingRef.current = false;
		};
	}, [modelPath]);

	const infer = useCallback(
		async (imageData: ImageData, _handBbox?: HandBoundingBox, _landmarks?: any[]): Promise<GestureResult[]> => {
			// 🔥 이미 추론 중이면 스킵
			if (isInferringRef.current) {
				return [];
			}

			// 🔥 기본 조건 체크
			if (loading || !readyRef.current || !sessionRef.current || !ortRef.current) {
				return [];
			}

			// 🔥 추론 시작 플래그 설정
			isInferringRef.current = true;

			try {
				// 🔥 프레임 카운트 증가
				frameCountRef.current += 1;

				const { width, height, data } = imageData;
				const total = width * height;
				const inputTensor = new Float32Array(3 * total);
				for (let i = 0; i < total; i++) {
					inputTensor[i] = data[i * 4] / 255; // R
					inputTensor[total + i] = data[i * 4 + 1] / 255; // G
					inputTensor[2 * total + i] = data[i * 4 + 2] / 255; // B
				}
				const tensor = new ortRef.current.Tensor("float32", inputTensor, [1, 3, height, width]);

				const inputName = sessionRef.current.inputNames[0];
				const feeds = { [inputName]: tensor };
				const results = await sessionRef.current.run(feeds);
				const outputName = sessionRef.current.outputNames[0];
				const output = results[outputName];

				const detections = postprocess(output.data as Float32Array, output.dims as number[]);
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

	// 🔥 FPS 리셋 함수 추가
	const resetFps = useCallback(() => {
		frameCountRef.current = 0;
		lastTimeRef.current = Date.now();
		setFps(0);
	}, []);

	return {
		ready,
		error,
		loading,
		fps, // 🔥 FPS 반환
		infer,
		resetFps, // 🔥 FPS 리셋 함수 반환
		hasSession: !!sessionRef.current,
		hasOrt: !!ortRef.current,
	};
}

// postprocess와 getClassName 함수는 동일...
function postprocess(data: Float32Array, dims: number[]): GestureResult[] {
	const [, numFeatures, numBoxes] = dims;
	const confThreshold = 0.1;
	const numClasses = numFeatures - 4;
	const detections: { classId: number; confidence: number; bbox: number[] }[] = [];

	for (let i = 0; i < numBoxes; i++) {
		const centerX = data[0 * numBoxes + i];
		const centerY = data[1 * numBoxes + i];
		const width = data[2 * numBoxes + i];
		const height = data[3 * numBoxes + i];

		const classProbs = Array.from({ length: numClasses }, (_, c) => data[(4 + c) * numBoxes + i]);
		const maxProb = Math.max(...classProbs);
		const classId = classProbs.indexOf(maxProb);

		if (maxProb > confThreshold) {
			const x1 = Math.max(0, centerX - width / 2);
			const y1 = Math.max(0, centerY - height / 2);
			const x2 = Math.min(1, centerX + width / 2);
			const y2 = Math.min(1, centerY + height / 2);
			detections.push({ classId, confidence: maxProb, bbox: [x1, y1, x2, y2] });
		}
	}

	if (detections.length === 0) return [];

	const countMap = detections.reduce<Record<number, number>>((acc, det) => {
		acc[det.classId] = (acc[det.classId] || 0) + 1;
		return acc;
	}, {});

	// 3) 가장 많이 검출된 클래스 선택
	const bestClass = Object.entries(countMap).reduce((a, b) => (b[1] > a[1] ? b : a), ["0", 0])[0];
	const bestClassId = Number(bestClass);

	const bestDet = detections
		.filter((det) => det.classId === bestClassId)
		.reduce((prev, cur) => (cur.confidence > prev.confidence ? cur : prev));

	console.log(
		`✅ 최종 선택된 제스처: ${getClassName(bestClassId)} (${(bestDet.confidence * 100).toFixed(1)}%) - count ${
			countMap[bestClassId]
		}`
	);

	return [
		{
			className: getClassName(bestClassId),
			confidence: bestDet.confidence,
			bbox: bestDet.bbox,
		},
	];
}

function getClassName(classId: number): string {
	const classNames = ["one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];
	return classNames[classId] || `class_${classId}`;
}
