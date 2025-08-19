// src/pages/GestureBenchPage.tsx
import React, { useEffect, useRef, useState } from "react";
import { runAllBenches, runParallelSessions, createTestImageData } from "../../hooks/onnxBench";

const GestureBenchPage: React.FC = () => {
	const [running, setRunning] = useState(false);
	const videoRef = useRef<HTMLVideoElement | null>(null);
	const [useVideoInput, setUseVideoInput] = useState(false);

	// 병렬 옵션
	const [workerCount, setWorkerCount] = useState<number>(4);
	const [parallelImages, setParallelImages] = useState<number>(64);
	const [parallelEP, setParallelEP] = useState<"cpu" | "wasm">("cpu");
	const [wasmThreads, setWasmThreads] = useState<number>(1);

	useEffect(() => {
		if (!useVideoInput) return;
		(async () => {
			try {
				const stream = await navigator.mediaDevices.getUserMedia({
					video: { width: 640, height: 480, facingMode: "user" },
					audio: false,
				});
				if (videoRef.current) {
					videoRef.current.srcObject = stream;
				}
			} catch (e) {
				console.error("카메라 초기화 실패:", e);
			}
		})();
		return () => {
			if (videoRef.current?.srcObject) {
				(videoRef.current.srcObject as MediaStream).getTracks().forEach((t) => t.stop());
			}
		};
	}, [useVideoInput]);

	const onRunSimpleBench = async () => {
		setRunning(true);
		try {
			const modelPath = "/models/best.onnx"; // 필요 시 수정
			await runAllBenches(modelPath, 1000, useVideoInput ? videoRef.current ?? undefined : undefined);
		} catch (e) {
			console.error("벤치 실행 오류:", e);
		} finally {
			setRunning(false);
		}
	};

	// src/pages/GestureBenchPage.tsx (핵심 로직 변경 없음)
	const onRunParallelBench = async () => {
		setRunning(true);
		try {
			const modelPath = "/models/best.onnx";
			const imgs: ImageData[] = Array.from({ length: parallelImages }, () => createTestImageData(160, 160));

			console.log("crossOriginIsolated:", (window as any).crossOriginIsolated);
			console.log("SharedArrayBuffer:", typeof (window as any).SharedArrayBuffer !== "undefined");

			const res = await runParallelSessions(modelPath, imgs, {
				K: workerCount,
				ep: parallelEP,
				wasmThreads,
			});

			console.log(
				`[PARALLEL] EP=${res.ep} workers=${res.K} wasmThreads=${res.wasmThreads} ` +
					`processed=${res.totalProcessed} in ${res.ms.toFixed(2)}ms (${res.perImageMs.toFixed(2)} ms/img)`
			);

			if (!(window as any).crossOriginIsolated && parallelEP === "wasm" && wasmThreads > 1) {
				console.warn(
					"crossOriginIsolated=false: 멀티스레드가 1로 폴백되었습니다. COOP/COEP 헤더를 설정하면 개선됩니다."
				);
			}
		} catch (e) {
			console.error("병렬 벤치 실행 오류:", e);
		} finally {
			setRunning(false);
		}
	};

	return (
		<div style={{ padding: 24, fontFamily: "system-ui, -apple-system, Segoe UI, Roboto, Arial" }}>
			<h1 style={{ marginBottom: 16 }}>ONNXRuntime Web 벤치마크</h1>

			<div style={{ marginBottom: 16 }}>
				<label style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
					<input type="checkbox" checked={useVideoInput} onChange={(e) => setUseVideoInput(e.target.checked)} />
					비디오 스냅샷으로 테스트 (미체크 시 랜덤 이미지 사용)
				</label>
			</div>

			{useVideoInput && (
				<div style={{ marginBottom: 16 }}>
					<video
						ref={videoRef}
						autoPlay
						playsInline
						muted
						style={{
							width: 320,
							height: 240,
							background: "#000",
							borderRadius: 8,
							border: "1px solid #e5e7eb",
							objectFit: "cover",
						}}
					/>
				</div>
			)}

			<div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginBottom: 20 }}>
				<button
					onClick={onRunSimpleBench}
					disabled={running}
					style={{
						background: running ? "#9CA3AF" : "#2563EB",
						color: "#fff",
						padding: "10px 16px",
						borderRadius: 8,
						border: "none",
						cursor: running ? "not-allowed" : "pointer",
						fontWeight: 600,
					}}
				>
					{running ? "실행 중..." : "단일 세션 벤치 (CPU / WASM-1 / WASM-Multi)"}
				</button>

				<div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
					<label>워커 수</label>
					<input
						type="number"
						min={1}
						max={16}
						value={workerCount}
						onChange={(e) => setWorkerCount(Math.max(1, Math.min(16, Number(e.target.value) || 1)))}
						style={{ width: 80 }}
					/>
					<label>이미지 개수</label>
					<input
						type="number"
						min={1}
						max={10000}
						value={parallelImages}
						onChange={(e) => setParallelImages(Math.max(1, Number(e.target.value) || 1))}
						style={{ width: 100 }}
					/>
					<label>EP</label>
					<select value={parallelEP} onChange={(e) => setParallelEP(e.target.value as "cpu" | "wasm")}>
						<option value="cpu">cpu</option>
						<option value="wasm">wasm</option>
					</select>
					<label>WASM 스레드</label>
					<input
						type="number"
						min={1}
						max={8}
						value={wasmThreads}
						onChange={(e) => setWasmThreads(Math.max(1, Math.min(8, Number(e.target.value) || 1)))}
						style={{ width: 80 }}
						disabled={parallelEP !== "wasm"}
					/>
					<button
						onClick={onRunParallelBench}
						disabled={running}
						style={{
							background: running ? "#9CA3AF" : "#059669",
							color: "#fff",
							padding: "10px 16px",
							borderRadius: 8,
							border: "none",
							cursor: running ? "not-allowed" : "pointer",
							fontWeight: 600,
						}}
					>
						{running ? "실행 중..." : "병렬 세션 벤치 (Workers × Sessions)"}
					</button>
				</div>
			</div>

			<div style={{ marginTop: 8, fontSize: 14, color: "#374151" }}>
				<p>결과는 브라우저 콘솔에 [BENCH], [PARALLEL] 로그로 출력됩니다.</p>
				<p>WASM 멀티스레드 확인: 네트워크 탭에서 ort-wasm-simd-threaded.wasm 로드 여부를 확인하세요.</p>
				<p>환경: crossOriginIsolated/SharedArrayBuffer 활성화 시 WASM 병렬 효과가 커집니다.</p>
			</div>
		</div>
	);
};

export default GestureBenchPage;
