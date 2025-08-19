// src/bench/onnxBench.ts
// 브라우저에서 onnxruntime-web 벤치마크를 손쉽게 실행하기 위한 유틸 모듈

export async function loadOrt(): Promise<any> {
	let ort = (window as any).ort;
	if (!ort) {
		await new Promise<void>((resolve, reject) => {
			const s = document.createElement("script");
			s.src = "https://cdn.jsdelivr.net/npm/onnxruntime-web@1.16.3/dist/ort.min.js";
			s.onload = () => resolve();
			s.onerror = () => reject(new Error("Failed to load ort.min.js"));
			document.head.appendChild(s);
		});
		ort = (window as any).ort;
	}
	return ort;
}

export function createTestImageData(width = 160, height = 160): ImageData {
	const canvas = document.createElement("canvas");
	canvas.width = width;
	canvas.height = height;
	const ctx = canvas.getContext("2d")!;
	const imgData = ctx.createImageData(width, height);
	for (let i = 0; i < imgData.data.length; i += 4) {
		const v = Math.random() * 255;
		imgData.data[i] = v; // R
		imgData.data[i + 1] = v; // G
		imgData.data[i + 2] = v; // B
		imgData.data[i + 3] = 255; // A
	}
	return imgData;
}

export function snapshotFromVideo(video: HTMLVideoElement, width = 160, height = 160): ImageData {
	const off = document.createElement("canvas");
	off.width = width;
	off.height = height;
	off.getContext("2d")!.drawImage(video, 0, 0, width, height);
	return off.getContext("2d")!.getImageData(0, 0, width, height);
}

export async function createCpuSession(modelPath: string) {
	const ort = await loadOrt();
	const sessionOptions = {
		executionProviders: ["cpu"] as const,
		graphOptimizationLevel: "all",
		enableCpuMemArena: false,
		enableMemPattern: false,
		executionMode: "parallel",
	};
	const session = await ort.InferenceSession.create(modelPath, sessionOptions);
	return { ort, session, ep: "cpu" as const };
}

export async function createWasmSession(modelPath: string, numThreads = 1, simd = true) {
	const ort = await loadOrt();
	try {
		// 세션 생성 전에 설정해야 적용됨
		ort.env.wasm.simd = simd;
		ort.env.wasm.numThreads = numThreads;
		ort.env.wasm.wasmPaths = "https://cdn.jsdelivr.net/npm/onnxruntime-web@1.16.3/dist/";
		ort.env.wasm.proxy = false;
	} catch (e) {
		console.warn("WASM env setup failed:", e);
	}
	const sessionOptions = {
		executionProviders: ["wasm"] as const,
		graphOptimizationLevel: "all",
		enableCpuMemArena: false,
		enableMemPattern: false,
		executionMode: "parallel",
	};
	const session = await ort.InferenceSession.create(modelPath, sessionOptions);
	return { ort, session, ep: "wasm" as const };
}

export function makeInfer(ort: any, session: any) {
	// useGestureModel과 동일한 입력 전처리를 벤치용으로 최소화
	return async (imageData: ImageData) => {
		const { width, height, data } = imageData;
		const total = width * height;
		const inputTensor = new Float32Array(3 * total);
		for (let i = 0; i < total; i++) {
			inputTensor[i] = data[i * 4] / 255;
			inputTensor[total + i] = data[i * 4 + 1] / 255;
			inputTensor[2 * total + i] = data[i * 4 + 2] / 255;
		}
		const tensor = new ort.Tensor("float32", inputTensor, [1, 3, height, width]);
		const inputName = session.inputNames[0];
		const feeds = { [inputName]: tensor };
		await session.run(feeds);
		return null;
	};
}

export async function benchmarkInfer(infer: (img: ImageData) => Promise<any>, imageData: ImageData, iters = 1000) {
	// 워밍업
	for (let i = 0; i < 5; i++) await infer(imageData);
	const t0 = performance.now();
	for (let i = 0; i < iters; i++) {
		await infer(imageData);
	}
	const t1 = performance.now();
	const avg = (t1 - t0) / iters;
	console.log(`[BENCH] ${iters} iters avg infer = ${avg.toFixed(2)}ms`);
	return avg;
}

// 한 번에 CPU / WASM(1) / WASM(멀티) 벤치 수행
export async function runAllBenches(modelPath: string, iters = 100, useVideo?: HTMLVideoElement) {
	// 고정 입력: 랜덤 이미지 또는 비디오 스냅샷
	const imageData = useVideo ? snapshotFromVideo(useVideo, 160, 160) : createTestImageData(160, 160);

	console.log("crossOriginIsolated:", (window as any).crossOriginIsolated);
	console.log("SharedArrayBuffer:", typeof (window as any).SharedArrayBuffer !== "undefined");
	console.log("HW Concurrency:", navigator.hardwareConcurrency);

	console.log("=== CPU EP ===");
	{
		const { ort, session } = await createCpuSession(modelPath);
		const infer = makeInfer(ort, session);
		await benchmarkInfer(infer, imageData, iters);
	}

	console.log("=== WASM EP (threads=1) ===");
	{
		const { ort, session } = await createWasmSession(modelPath, 1, true);
		const infer = makeInfer(ort, session);
		await benchmarkInfer(infer, imageData, iters);
	}

	console.log("=== WASM EP (threads=multi) ===");
	{
		const threads = Math.min(navigator.hardwareConcurrency || 4, 4);
		const { ort, session } = await createWasmSession(modelPath, threads, true);
		const infer = makeInfer(ort, session);
		await benchmarkInfer(infer, imageData, iters);
	}

	console.log("Tip: 네트워크 탭에서 ort-wasm-simd-threaded.wasm 로드 여부를 확인하세요 (멀티스레드 확인).");
}
