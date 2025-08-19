// src/pages/GestureBenchPage.tsx
import React, { useEffect, useRef, useState } from "react";
import { runAllBenches } from "../../hooks/onnxBench";

const GestureBenchPage: React.FC = () => {
	const [running, setRunning] = useState(false);
	const videoRef = useRef<HTMLVideoElement>(null);
	const [useVideoInput, setUseVideoInput] = useState(false);

	useEffect(() => {
		if (!useVideoInput) return;
		(async () => {
			try {
				const stream = await navigator.mediaDevices.getUserMedia({
					video: { width: 640, height: 480, facingMode: "user" },
					audio: false,
				});
				if (videoRef.current) videoRef.current.srcObject = stream;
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

	const onRun = async () => {
		setRunning(true);
		try {
			// 필요 시 모델 경로 수정
			const modelPath = "/models/best.onnx";
			await runAllBenches(modelPath, 100, useVideoInput ? videoRef.current || undefined : undefined);
		} catch (e) {
			console.error("벤치 실행 오류:", e);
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

			<button
				onClick={onRun}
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
				{running ? "실행 중..." : "벤치마크 실행 (CPU / WASM-1 / WASM-Multi)"}
			</button>

			<div style={{ marginTop: 24, fontSize: 14, color: "#374151" }}>
				<p>결과는 브라우저 콘솔에 [BENCH] 로그로 출력됩니다.</p>
				<p>멀티스레드 확인: 개발자도구 네트워크 탭에서 ort-wasm-simd-threaded.wasm 로드 여부를 확인하세요.</p>
				<p>환경: crossOriginIsolated/SharedArrayBuffer 가능하면 멀티스레드 WASM 성능 향상이 기대됩니다.</p>
			</div>
		</div>
	);
};

export default GestureBenchPage;
