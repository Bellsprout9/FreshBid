// src/bench/onnxBench.ts
// 브라우저에서 onnxruntime-web 벤치마크 및 병렬(멀티 세션) 실행 유틸

const toAbs = (p: string) => (/^https?:\/\//.test(p) ? p : new URL(p, location.origin).toString());
// ------------- 공통 로더 -------------
export async function loadOrt(): Promise<any> {
	let ort = (window as any).ort;
	if (!ort) {
		await new Promise((resolve, reject) => {
			const s = document.createElement("script");
			s.src = "https://cdn.jsdelivr.net/npm/onnxruntime-web@1.16.3/dist/ort.min.js";
			s.onload = () => resolve(null);
			s.onerror = () => reject(new Error("Failed to load ort.min.js"));
			document.head.appendChild(s);
		});
		ort = (window as any).ort;
	}

	// [추가] 공통 기본 설정: 세션 생성 이전에 1회만 설정되도록 여기 배치
	try {
		// 절대 URL + 끝에 슬래시 유지 (상대경로 방지)
		ort.env.wasm.wasmPaths = "https://cdn.jsdelivr.net/npm/onnxruntime-web@1.16.3/dist/";

		// 기본값: SIMD on
		ort.env.wasm.simd = true;

		// crossOriginIsolated가 아니면 멀티스레드 비활성화(폴백)
		const isIsolated = (window as any).crossOriginIsolated === true;
		ort.env.wasm.numThreads = isIsolated ? navigator.hardwareConcurrency || 4 : 1;

		// proxy는 사용 안 함(직접 워커 구성 사용)
		ort.env.wasm.proxy = false;
	} catch (e) {
		console.warn("WASM env default setup failed:", e);
	}

	return ort;
}

// ------------- 입력 생성 -------------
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

// ------------- 세션 생성 -------------
export async function createCpuSession(modelPath: string) {
	const ort = await loadOrt();
	const sessionOptions = {
		executionProviders: ["cpu"] as const,
		graphOptimizationLevel: "all",
		enableCpuMemArena: false,
		enableMemPattern: false,
		executionMode: "parallel",
	};
	const session = await ort.InferenceSession.create(toAbs(modelPath), sessionOptions);
	return { ort, session, ep: "cpu" as const };
}

export async function createWasmSession(modelPath: string, numThreads = 1, simd = true) {
	const ort = await loadOrt();
	try {
		// [수정] 세션 생성 전에 env를 최종 확정
		const isIsolated = (window as any).crossOriginIsolated === true;
		ort.env.wasm.simd = simd;
		// crossOriginIsolated가 아니면 강제로 1스레드로 폴백
		ort.env.wasm.numThreads = isIsolated ? numThreads : 1;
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
	const session = await ort.InferenceSession.create(toAbs(modelPath), sessionOptions);
	return { ort, session, ep: "wasm" as const };
}

// ------------- infer 함수 -------------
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

// ------------- 벤치마크 -------------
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

export async function runAllBenches(modelPath: string, iters = 1000, useVideo?: HTMLVideoElement) {
	// 고정 입력: 랜덤 이미지 또는 비디오 스냅샷
	const imageData = useVideo ? snapshotFromVideo(useVideo, 160, 160) : createTestImageData(160, 160);

	console.log("crossOriginIsolated:", (window as any).crossOriginIsolated);
	console.log("SharedArrayBuffer:", typeof (window as any).SharedArrayBuffer !== "undefined");
	console.log("HW Concurrency:", navigator.hardwareConcurrency);

	console.log("=== CPU EP ===");
	{
		const cpu = await createCpuSession(toAbs(modelPath));
		const inferCpu = makeInfer(cpu.ort, cpu.session);
		await benchmarkInfer(inferCpu, imageData, iters);
	}

	console.log("=== WASM EP (threads=1) ===");
	{
		const wasm1 = await createWasmSession(toAbs(modelPath), 1, true);
		const inferWasm1 = makeInfer(wasm1.ort, wasm1.session);
		await benchmarkInfer(inferWasm1, imageData, iters);
	}

	console.log("=== WASM EP (threads=multi) ===");
	{
		const threads = Math.min(navigator.hardwareConcurrency || 4, 4);
		const wasmm = await createWasmSession(toAbs(modelPath), threads, true);
		const inferWasmm = makeInfer(wasmm.ort, wasmm.session);
		await benchmarkInfer(inferWasmm, imageData, iters);
	}

	console.log("Tip: 네트워크 탭에서 ort-wasm-simd-threaded.wasm 로드 여부를 확인하세요 (멀티스레드 확인).");
}

// ------------- 멀티 워커 × 멀티 세션 병렬 실행 -------------
export function chunk<T>(arr: T[], k: number): T[][] {
	const out: T[][] = Array.from({ length: k }, () => []);
	arr.forEach((v, i) => out[i % k].push(v));
	return out;
}

// ------------- 워커 스크립트 -------------
function createWorker(): Worker {
	const workerCode = `
self.onmessage = async (e) => {
  const data = e.data;

  if (data.type === "init") {
    const g = self;

    if (!g.ort) {
      importScripts("https://cdn.jsdelivr.net/npm/onnxruntime-web@1.16.3/dist/ort.min.js");
    }

    try {
      // [중요] 세션 생성 전에 env 설정
      const isIsolated = (self.crossOriginIsolated === true);
      g.ort.env.wasm.simd = true;
      g.ort.env.wasm.numThreads = data.numThreads && isIsolated ? data.numThreads : 1;
      g.ort.env.wasm.wasmPaths = "https://cdn.jsdelivr.net/npm/onnxruntime-web@1.16.3/dist/";
      g.ort.env.wasm.proxy = false;
    } catch (e) {
      console.warn("worker WASM env setup failed:", e);
    }

    g.session = await g.ort.InferenceSession.create(data.modelPath, {
      executionProviders: data.ep === "wasm" ? ["wasm"] : ["cpu"],
      graphOptimizationLevel: "all",
      enableCpuMemArena: false,
      enableMemPattern: false,
      executionMode: "parallel",
    });

    postMessage({ type: "inited" });
    return;
  }

  if (data.type === "run") {
    const g = self;
    const resultsCount = data.images.length;

    for (const img of data.images) {
      const { width, height, data: px } = img;
      const total = width * height;
      const input = new Float32Array(3 * total);

      for (let i = 0; i < total; i++) {
        input[i] = px[i * 4] / 255;
        input[total + i] = px[i * 4 + 1] / 255;
        input[2 * total + i] = px[i * 4 + 2] / 255;
      }

      const tensor = new g.ort.Tensor("float32", input, [1, 3, height, width]);
      const feeds = { [g.session.inputNames[0]]: tensor };
      await g.session.run(feeds);
    }

    postMessage({ type: "done", resultsCount });
    return;
  }
};
`;
	const blob = new Blob([workerCode], { type: "application/javascript" });
	const url = URL.createObjectURL(blob);
	return new Worker(url);
}
// ------------- 병렬 실행 -------------
export async function runParallelSessions(
	modelPath: string,
	images: ImageData[],
	opts?: {
		K?: number;
		ep?: "cpu" | "wasm";
		wasmThreads?: number;
	}
) {
	const K = opts?.K ?? Math.min(navigator.hardwareConcurrency || 4, 4);
	const ep = opts?.ep ?? "cpu";
	const requestedThreads = opts?.wasmThreads ?? 1;

	const absModelUrl = toAbs(modelPath); // 메인에서 절대 URL로 확정

	// [추가] 메인에서도 crossOriginIsolated 체크해 워커에 전달
	const isIsolated = (window as any).crossOriginIsolated === true;
	const threadsToUse = isIsolated ? requestedThreads : 1;

	const serialize = (img: ImageData) => ({ width: img.width, height: img.height, data: img.data });
	const workers = Array.from({ length: K }, () => createWorker());

	// init
	await Promise.all(
		workers.map(
			(w) =>
				new Promise<void>((resolve) => {
					w.onmessage = (e) => {
						if ((e.data as any)?.type === "inited") resolve();
					};
					w.postMessage({ type: "init", modelPath: absModelUrl, ep, numThreads: threadsToUse });
				})
		)
	);

	// run
	const parts = chunk(images, K);
	const t0 = performance.now();
	const promises = parts.map(
		(imgs, idx) =>
			new Promise<number>((resolve) => {
				workers[idx].onmessage = (e) => {
					if ((e.data as any)?.type === "done") resolve((e.data as any).resultsCount as number);
				};
				workers[idx].postMessage({ type: "run", images: imgs.map(serialize) });
			})
	);
	const counts = await Promise.all(promises);
	const t1 = performance.now();
	workers.forEach((w) => w.terminate());

	return {
		totalProcessed: counts.reduce((a, b) => a + b, 0),
		ms: t1 - t0,
		perImageMs: (t1 - t0) / (images.length || 1),
		K,
		ep,
		wasmThreads: threadsToUse, // [수정] 실제 사용 스레드 보고
	};
}
