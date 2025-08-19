// src/hooks/useGestureModelCpu.ts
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

export function useGestureModelCpu(modelPath: string) {
	const [ready, setReady] = useState(false);
	const [error, setError] = useState<string | null>(null);
	const [loading, setLoading] = useState(false);
	const [fps, setFps] = useState(0);

	const sessionRef = useRef<any>(null);
	const ortRef = useRef<any>(null);
	const initializingRef = useRef(false);
	const readyRef = useRef(false);
	const isInferringRef = useRef(false);

	// FPS
	const frameCountRef = useRef(0);
	const lastTimeRef = useRef(Date.now());
	const fpsUpdateIntervalRef = useRef<ReturnType<typeof setInterval>>();

	useEffect(() => {
		fpsUpdateIntervalRef.current = setInterval(() => {
			const now = Date.now();
			const elapsed = (now - lastTimeRef.current) / 1000;
			if (elapsed > 0) {
				const currentFps = frameCountRef.current / elapsed;
				setFps(Math.round(currentFps * 10) / 10);
				frameCountRef.current = 0;
				lastTimeRef.current = now;
			}
		}, 1000);
		return () => {
			if (fpsUpdateIntervalRef.current) clearInterval(fpsUpdateIntervalRef.current);
		};
	}, []);

	useEffect(() => {
		readyRef.current = ready;
	}, [ready]);

	useEffect(() => {
		let isMounted = true;

		const initModel = async () => {
			if (initializingRef.current) return;

			initializingRef.current = true;
			setLoading(true);
			setError(null);
			setReady(false);
			readyRef.current = false;

			try {
				let ort = (window as any).ort;

				// onnxruntime-web 스크립트 로드 (공통)
				if (!ort) {
					const script = document.createElement("script");
					script.src = "https://cdn.jsdelivr.net/npm/onnxruntime-web@1.16.3/dist/ort.min.js";
					document.head.appendChild(script);

					await new Promise((resolve, reject) => {
						const timeout = setTimeout(() => reject(new Error("ONNX Runtime 로딩 타임아웃")), 10000);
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

				// ⚠️ WASM 관련 설정 완전 제거 (simd/numThreads/wasmPaths/proxy 등 없음)
				// CPU 전용 세션 옵션
				const sessionOptions = {
					executionProviders: ["cpu"] as const, // CPU 고정
					graphOptimizationLevel: "all",
					enableCpuMemArena: false,
					enableMemPattern: false,
					executionMode: "parallel",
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
			} catch (e) {
				const errorMessage = e instanceof Error ? e.message : String(e);
				if (isMounted) {
					setError(errorMessage);
					setReady(false);
					readyRef.current = false;
				}
			} finally {
				if (isMounted) setLoading(false);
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
			if (isInferringRef.current) return [];
			if (loading || !readyRef.current || !sessionRef.current || !ortRef.current) return [];

			isInferringRef.current = true;
			try {
				frameCountRef.current += 1;

				const { width, height, data } = imageData;
				const total = width * height;
				const inputTensor = new Float32Array(3 * total);
				for (let i = 0; i < total; i++) {
					inputTensor[i] = data[i * 4] / 255;
					inputTensor[total + i] = data[i * 4 + 1] / 255;
					inputTensor[2 * total + i] = data[i * 4 + 2] / 255;
				}
				const tensor = new ortRef.current.Tensor("float32", inputTensor, [1, 3, height, width]);

				const inputName = sessionRef.current.inputNames[0];
				const feeds = { [inputName]: tensor };
				const results = await sessionRef.current.run(feeds);
				const outputName = sessionRef.current.outputNames;
				const output = results[outputName];

				const detections = postprocess(output.data as Float32Array, output.dims as number[]);
				return detections;
			} catch (e) {
				console.error("❌ 추론 중 오류:", e);
				return [];
			} finally {
				isInferringRef.current = false;
			}
		},
		[loading]
	);

	const resetFps = useCallback(() => {
		frameCountRef.current = 0;
		lastTimeRef.current = Date.now();
		setFps(0);
	}, []);

	return {
		ready,
		error,
		loading,
		fps,
		infer,
		resetFps,
		hasSession: !!sessionRef.current,
		hasOrt: !!ortRef.current,
	};
}

// 동일 postprocess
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

	const bestClass = Object.entries(countMap).reduce((a, b) => (b[1] > a[1] ? b : a), ["0", 0])[0];
	const bestClassId = Number(bestClass);

	const bestDet = detections
		.filter((det) => det.classId === bestClassId)
		.reduce((prev, cur) => (cur.confidence > prev.confidence ? cur : prev));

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
