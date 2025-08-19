import React, { useEffect, useRef, useState } from "react";
import { useGestureModel, type GestureResult } from "../../hooks/useGestureModel";
import { HAND_CONNECTIONS, Hands, type Results } from "@mediapipe/hands";
import { drawConnectors, drawLandmarks } from "@mediapipe/drawing_utils";
import { Camera } from "@mediapipe/camera_utils";

const GestureTestView: React.FC = () => {
	const localVideoRef = useRef<HTMLVideoElement>(null);
	const canvasRef = useRef<HTMLCanvasElement>(null);

	// 제스처 상태
	const [currentGesture, setCurrentGesture] = useState<string | null>(null);
	const [confidence, setConfidence] = useState<number>(0);
	const [detectionLog, setDetectionLog] = useState<string[]>([]);

	// MediaPipe Camera 참조
	const cameraRef = useRef<Camera | null>(null);
	const handsRef = useRef<Hands | null>(null);

	const { ready, loading, error, fps, infer } = useGestureModel("/models/best.onnx");

	// 카메라 스트림 초기화
	useEffect(() => {
		const initCamera = async () => {
			try {
				const stream = await navigator.mediaDevices.getUserMedia({
					video: { width: 1280, height: 720, facingMode: "user" },
					audio: false,
				});

				if (localVideoRef.current) {
					localVideoRef.current.srcObject = stream;
				}
			} catch (err) {
				console.error("카메라 초기화 실패:", err);
			}
		};

		initCamera();
	}, []);

	// MediaPipe + ONNX 제스처 인식 (원래 코드에서 그대로 가져옴)
	useEffect(() => {
		const video = localVideoRef.current;
		if (!video || !ready) return;

		const hands = new Hands({
			locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`,
		});

		hands.setOptions({
			maxNumHands: 1,
			modelComplexity: 1,
			minDetectionConfidence: 0.7,
			minTrackingConfidence: 0.5,
		});

		hands.onResults(async (results: Results) => {
			if (!canvasRef.current) return;

			const ctx = canvasRef.current.getContext("2d")!;
			canvasRef.current.width = video.videoWidth;
			canvasRef.current.height = video.videoHeight;
			ctx.clearRect(0, 0, video.videoWidth, video.videoHeight);

			if (!results.multiHandLandmarks?.length) {
				setCurrentGesture(null);
				setConfidence(0);
				return;
			}

			const lm = results.multiHandLandmarks[0];
			const xs = lm.map((p) => p.x * video.videoWidth);
			const ys = lm.map((p) => p.y * video.videoHeight);
			const pad = 30;
			const x1 = Math.max(0, Math.min(...xs) - pad);
			const y1 = Math.max(0, Math.min(...ys) - pad);
			const x2 = Math.min(video.videoWidth, Math.max(...xs) + pad);
			const y2 = Math.min(video.videoHeight, Math.max(...ys) + pad);
			const w = x2 - x1;
			const h = y2 - y1;

			// Crop & resize (원래 코드와 동일)
			const off = document.createElement("canvas");
			off.width = video.videoWidth;
			off.height = video.videoHeight;
			off.getContext("2d")!.drawImage(video, 0, 0);
			const crop = document.createElement("canvas");
			crop.width = w;
			crop.height = h;
			crop.getContext("2d")!.drawImage(off, x1, y1, w, h, 0, 0, w, h);
			const rz = document.createElement("canvas");
			rz.width = 160;
			rz.height = 160;
			rz.getContext("2d")!.drawImage(crop, 0, 0, w, h, 0, 0, 160, 160);
			const imageData = rz.getContext("2d")!.getImageData(0, 0, 160, 160);

			// ONNX inference
			const dets: GestureResult[] = await infer(imageData);

			if (dets.length > 0) {
				const detection = dets[0];
				setCurrentGesture(detection.className);
				setConfidence(detection.confidence);

				// 로그 추가
				const timestamp = new Date().toLocaleTimeString();
				const logEntry = `${timestamp}: ${detection.className} (${(detection.confidence * 100).toFixed(1)}%)`;
				setDetectionLog((prev) => [logEntry, ...prev.slice(0, 19)]); // 최근 20개만 유지
			}

			// Draw overlays (원래 코드와 동일)
			ctx.strokeStyle = "#00F";
			ctx.lineWidth = 4;
			ctx.strokeRect(x1, y1, w, h);
			drawConnectors(ctx, lm, HAND_CONNECTIONS, {
				color: "#0F0",
				lineWidth: 2,
			});
			drawLandmarks(ctx, lm, { color: "#F00", lineWidth: 2 });

			if (dets.length) {
				const b = dets[0];
				ctx.fillStyle = "#F00";
				ctx.font = "24px Arial";
				ctx.fillText(`${b.className}: ${(b.confidence * 100).toFixed(1)}%`, x1, y1 - 10);
			}
		});

		const camera = new Camera(video, {
			onFrame: async () => {
				await hands.send({ image: video });
			},
			width: 1280,
			height: 720,
		});

		camera.start();

		// ref에 저장
		handsRef.current = hands;
		cameraRef.current = camera;

		return () => {
			hands.close();
			camera.stop();
		};
	}, [ready, infer]);

	// 컴포넌트 언마운트 시 정리
	useEffect(() => {
		return () => {
			if (handsRef.current) {
				handsRef.current.close();
			}
			if (cameraRef.current) {
				cameraRef.current.stop();
			}
		};
	}, []);

	return (
		<div style={{ padding: "20px", fontFamily: "Arial, sans-serif" }}>
			<h1 style={{ color: "#1f2937", marginBottom: "20px" }}>제스처 인식 테스트</h1>

			{/* 상태 정보 */}
			<div
				style={{
					display: "flex",
					gap: "10px",
					marginBottom: "20px",
					flexWrap: "wrap",
				}}
			>
				<div
					style={{
						padding: "8px 16px",
						borderRadius: "6px",
						color: "white",
						backgroundColor: ready ? "#10b981" : loading ? "#f59e0b" : "#ef4444",
						fontSize: "14px",
						fontWeight: "600",
					}}
				>
					모델: {ready ? "준비완료" : loading ? "로딩중" : error ? "오류" : "대기중"}
				</div>

				{fps > 0 && (
					<div
						style={{
							padding: "8px 16px",
							borderRadius: "6px",
							color: "white",
							backgroundColor: "#3b82f6",
							fontSize: "14px",
							fontWeight: "600",
						}}
					>
						FPS: {fps.toFixed(1)}
					</div>
				)}

				{currentGesture && (
					<div
						style={{
							padding: "8px 16px",
							borderRadius: "6px",
							color: "white",
							backgroundColor: "#8b5cf6",
							fontSize: "14px",
							fontWeight: "600",
						}}
					>
						제스처: {currentGesture} ({(confidence * 100).toFixed(1)}%)
					</div>
				)}
			</div>

			<div style={{ display: "flex", gap: "20px", flexWrap: "wrap" }}>
				{/* 비디오 영역 */}
				<div style={{ flex: "1", minWidth: "400px" }}>
					<h3>카메라 화면</h3>
					<div style={{ position: "relative" }}>
						<video
							ref={localVideoRef}
							autoPlay
							playsInline
							muted
							style={{
								width: "100%",
								maxWidth: "640px",
								height: "480px",
								border: "2px solid #3b82f6",
								borderRadius: "8px",
								backgroundColor: "#000",
								objectFit: "cover",
							}}
						/>
						<canvas
							ref={canvasRef}
							style={{
								position: "absolute",
								top: 0,
								left: 0,
								width: "100%",
								maxWidth: "640px",
								height: "480px",
								pointerEvents: "none",
								borderRadius: "8px",
							}}
						/>
					</div>
				</div>

				{/* 결과 영역 */}
				<div style={{ flex: "1", minWidth: "300px" }}>
					<h3>인식 결과</h3>
					<div
						style={{
							border: "1px solid #e5e7eb",
							borderRadius: "8px",
							padding: "16px",
							backgroundColor: "#f9fafb",
							maxHeight: "400px",
							overflowY: "auto",
						}}
					>
						{detectionLog.length > 0 ? (
							detectionLog.map((log, index) => (
								<div
									key={index}
									style={{
										padding: "4px 0",
										borderBottom: index < detectionLog.length - 1 ? "1px solid #e5e7eb" : "none",
										fontSize: "14px",
										fontFamily: "monospace",
									}}
								>
									{log}
								</div>
							))
						) : (
							<p style={{ color: "#6b7280", textAlign: "center" }}>제스처를 인식 중입니다...</p>
						)}
					</div>
				</div>
			</div>

			{error && (
				<div
					style={{
						marginTop: "20px",
						padding: "12px",
						backgroundColor: "#fee2e2",
						border: "1px solid #fca5a5",
						borderRadius: "6px",
						color: "#dc2626",
					}}
				>
					오류: {error}
				</div>
			)}
		</div>
	);
};

export default GestureTestView;
