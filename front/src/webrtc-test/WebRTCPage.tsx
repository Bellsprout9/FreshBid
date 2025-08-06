import React, { useEffect, useRef, useState } from "react";
import { useParams, useSearchParams, useNavigate } from "react-router-dom";
import { Hands, HAND_CONNECTIONS, type Results } from "@mediapipe/hands";
import { Camera } from "@mediapipe/camera_utils";
import { drawConnectors, drawLandmarks } from "@mediapipe/drawing_utils";
import LiveAuctionCard from "../components/Live/LiveAuctionCard";
import { useGestureModel } from "../hooks/useGestureModel";

const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
const SERVER_URL = import.meta.env.VITE_SERVER_URL;
const SIGNALING_SERVER_URL = `${protocol}//${SERVER_URL}/api/call`;

const EC2_PUBLIC_IP = import.meta.env.VITE_EC2_PUBLIC_IP;
const TURNUSER = import.meta.env.VITE_TURNUSER;
const TURNPASS = import.meta.env.VITE_TURNPASS;
const ICE_SERVERS: RTCIceServer[] = [
	{ urls: "stun:stun.l.google.com:19302" },
	{ urls: "stun:stun1.l.google.com:19302" },
	{ urls: "stun:stun2.l.google.com:19302" },
	{
		urls: [`turn:${EC2_PUBLIC_IP}:3478?transport=udp`, `turn:${EC2_PUBLIC_IP}:3478?transport=tcp`],
		username: TURNUSER,
		credential: TURNPASS,
	},
];

const WebRTCParticipantView: React.FC = () => {
	const { id } = useParams();
	const roomId = Number(id);
	const [searchParams] = useSearchParams();
	const role = searchParams.get("type");
	const navigate = useNavigate();

	const wsRef = useRef<WebSocket | null>(null);
	const pcRef = useRef<RTCPeerConnection | null>(null);
	const localStreamRef = useRef<MediaStream | null>(null);
	const localVideoRef = useRef<HTMLVideoElement>(null);
	const remoteVideoRef = useRef<HTMLVideoElement>(null);
	const canvasRef = useRef<HTMLCanvasElement>(null);
	const cameraRef = useRef<Camera | null>(null);
	const handsRef = useRef<Hands | null>(null);

	const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null);

	const { ready, error, loading, infer, hasSession, hasOrt } = useGestureModel("/models/best.onnx");
	const modelReadyRef = useRef(ready);
	useEffect(() => {
		modelReadyRef.current = ready;
	}, [ready]);

	// 상태 확인
	useEffect(() => {
		console.log("🔍 WebRTC 페이지 모델 상태:", {
			ready,
			error,
			loading,
			hasSession,
			hasOrt,
		});
	}, [ready, error, loading, hasSession, hasOrt]);
	useEffect(() => {
		const ws = new WebSocket(SIGNALING_SERVER_URL);
		wsRef.current = ws;
		ws.onopen = async () => {
			await startLocalMedia();
		};
		ws.onmessage = async (msg) => {
			const data = JSON.parse(msg.data);
			switch (data.type) {
				case "startResponse":
					if (data.sdpAnswer) {
						await pcRef.current?.setRemoteDescription(
							new RTCSessionDescription({ type: "answer", sdp: data.sdpAnswer })
						);
					}
					break;
				case "iceCandidate":
					if (data.candidate) {
						await pcRef.current?.addIceCandidate(new RTCIceCandidate(data.candidate));
					}
					break;
			}
		};
		return () => cleanupRoom();
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	const sendWhenReady = (message: Record<string, unknown>) => {
		const ws = wsRef.current;
		if (!ws) return;
		const send = () => ws.send(JSON.stringify(message));
		if (ws.readyState === WebSocket.CONNECTING) {
			ws.addEventListener("open", send, { once: true });
		} else if (ws.readyState === WebSocket.OPEN) {
			send();
		}
	};

	const startLocalMedia = async () => {
		const isHost = role === "host";
		const localStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
		localStreamRef.current = localStream;
		const pc = new RTCPeerConnection({ iceServers: ICE_SERVERS });
		pcRef.current = pc;
		localStream.getTracks().forEach((track) => pc.addTrack(track, localStream));
		pc.onicecandidate = (e) => {
			if (e.candidate) sendWhenReady({ type: "onIceCandidate", roomId, candidate: e.candidate });
		};
		pc.ontrack = (e) => {
			const stream = e.streams[0];
			setRemoteStream(stream);
			if (remoteVideoRef.current && remoteVideoRef.current.srcObject !== stream) {
				remoteVideoRef.current.srcObject = stream;
			}
		};
		const offer = await pc.createOffer();
		await pc.setLocalDescription(offer);
		sendWhenReady({ type: isHost ? "host" : "participant", roomId, sdpOffer: offer.sdp });
		if (localVideoRef.current) localVideoRef.current.srcObject = localStream;

		handsRef.current = new Hands({
			locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`,
		});
		handsRef.current.setOptions({
			maxNumHands: 2,
			modelComplexity: 1,
			minDetectionConfidence: 0.7,
			minTrackingConfidence: 0.5,
		});
		handsRef.current.onResults(onHandsResults);

		if (localVideoRef.current) {
			cameraRef.current = new Camera(localVideoRef.current, {
				onFrame: async () => {
					if (handsRef.current && localVideoRef.current) {
						await handsRef.current.send({ image: localVideoRef.current });
					}
				},
				width: 1280,
				height: 720,
			});
			cameraRef.current.start();
		}
	};
	// WebRTCPage.tsx의 onHandsResults 함수 수정
	const onHandsResults = (results: Results) => {
		const canvas = canvasRef.current;
		const video = localVideoRef.current;
		if (!canvas || !video) return;

		const ctx = canvas.getContext("2d", { willReadFrequently: true });
		if (!ctx) return;

		canvas.width = video.videoWidth;
		canvas.height = video.videoHeight;
		ctx.clearRect(0, 0, canvas.width, canvas.height);

		const PADDING = 30;

		if (results.multiHandLandmarks) {
			for (let i = 0; i < results.multiHandLandmarks.length; i++) {
				const landmarks = results.multiHandLandmarks[i];

				drawConnectors(ctx, landmarks, HAND_CONNECTIONS, { color: "#00FF00", lineWidth: 4 });
				drawLandmarks(ctx, landmarks, { color: "#FF0000", lineWidth: 2 });

				const xs = landmarks.map((lm) => lm.x * canvas.width);
				const ys = landmarks.map((lm) => lm.y * canvas.height);
				const minX = Math.max(0, Math.min(...xs) - PADDING);
				const maxX = Math.min(canvas.width, Math.max(...xs) + PADDING);
				const minY = Math.max(0, Math.min(...ys) - PADDING);
				const maxY = Math.min(canvas.height, Math.max(...ys) + PADDING);

				ctx.strokeStyle = "#0000FF";
				ctx.lineWidth = 4;
				ctx.strokeRect(minX, minY, maxX - minX, maxY - minY);

				const fullImageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
				const handBbox = { x1: minX, y1: minY, x2: maxX, y2: maxY };

				// 🔥 올바른 infer 함수 호출 (landmarks 포함)
				infer(fullImageData, handBbox, landmarks)
					.then((results) => {
						console.log("🎯 마스킹된 제스처 인식 결과:", results);

						if (results.length > 0) {
							const bestResult = results[0];
							ctx.fillStyle = "#FF0000";
							ctx.font = "24px Arial";
							ctx.fillText(`${bestResult.className}: ${(bestResult.confidence * 100).toFixed(1)}%`, minX, minY - 10);
						}
					})
					.catch((error) => {
						console.error("❌ 제스처 인식 오류:", error);
					});
			}
		}
	};

	const cleanupRoom = () => {
		sendWhenReady({ type: "stop", roomId });
		wsRef.current?.close();
		pcRef.current?.close();
		pcRef.current = null;
		cameraRef.current?.stop();
		handsRef.current = null;
		if (localStreamRef.current) {
			localStreamRef.current.getTracks().forEach((t) => t.stop());
			localStreamRef.current = null;
		}
	};

	const leaveRoom = () => {
		cleanupRoom();
		navigate("/live");
	};

	return (
		<div style={{ display: "flex", padding: "20px", gap: "20px" }}>
			<div style={{ flex: 2 }}>
				<div style={{ position: "relative" }}>
					<video
						ref={role === "host" ? localVideoRef : remoteVideoRef}
						autoPlay
						playsInline
						muted={role === "host"}
						style={{ width: "100%", borderRadius: "12px", backgroundColor: "#000" }}
					/>
					<div
						style={{
							position: "absolute",
							top: 10,
							left: 10,
							background: "red",
							color: "white",
							padding: "5px 10px",
							borderRadius: "8px",
							fontWeight: "bold",
						}}
					>
						LIVE
					</div>
				</div>
				<div style={{ padding: "10px 0" }}>
					<p>
						라이브 제목: 어쩌고저쩌고 <span title="설명 툴팁">❕</span>
					</p>
					<p style={{ fontSize: "14px", color: "#666" }}>수신호로 편하게 입찰해보세요!</p>
					<LiveAuctionCard productName="신선한 사과" weight={5} grade="특" origin="국내산" startPrice={10000} />
				</div>
				{role === "participant" && (
					<div>
						<button
							style={{
								backgroundColor: "#6B7280",
								color: "white",
								width: "100%",
								padding: "12px",
								borderRadius: "8px",
								fontSize: "16px",
							}}
						>
							수동 입찰
						</button>
						<button
							onClick={leaveRoom}
							style={{
								backgroundColor: "#F87171",
								color: "white",
								width: "100%",
								padding: "12px",
								borderRadius: "8px",
								marginTop: "10px",
								fontSize: "16px",
							}}
						>
							라이브 나가기
						</button>
					</div>
				)}
				{role === "host" && (
					<button
						onClick={leaveRoom}
						style={{
							backgroundColor: "#F87171",
							color: "white",
							width: "100%",
							padding: "12px",
							borderRadius: "8px",
							marginTop: "10px",
							fontSize: "16px",
						}}
					>
						라이브 종료하기
					</button>
				)}
			</div>

			<div style={{ flex: 1, display: "flex", flexDirection: "column", gap: "20px" }}>
				<div style={{ backgroundColor: "#F8FAFC", padding: "15px", borderRadius: "12px" }}>
					<h3>입찰현황</h3>
					<ul style={{ listStyle: "none", padding: 0 }}>
						<li style={{ display: "flex", justifyContent: "space-between" }}>
							<span>*** 유저</span>
							<span style={{ color: "#22C55E" }}>55,000원</span>
						</li>
						<li style={{ display: "flex", justifyContent: "space-between" }}>
							<span>*** 유저</span>
							<span style={{ color: "#22C55E" }}>55,000원</span>
						</li>
						<li style={{ display: "flex", justifyContent: "space-between" }}>
							<span>*** 유저</span>
							<span style={{ color: "#22C55E" }}>55,000원</span>
						</li>
					</ul>
				</div>

				{role === "participant" && (
					<div style={{ position: "relative" }}>
						<h4>[내 화면]</h4>
						<canvas
							ref={canvasRef}
							style={{
								position: "absolute",
								top: 24,
								width: "100%",
								height: "calc(100% - 24px)",
								borderRadius: "8px",
								pointerEvents: "none",
							}}
						/>
						<video
							ref={localVideoRef}
							autoPlay
							playsInline
							muted
							style={{ width: "100%", border: "1px solid #ccc", borderRadius: "8px" }}
						/>
					</div>
				)}

				{role === "host" && (
					<div>
						<h4>예정된 경매</h4>
						<div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
							<LiveAuctionCard productName="신선한 사과" weight={5} grade="특" origin="국내산" startPrice={10000} />
							<LiveAuctionCard productName="신선한 사과" weight={5} grade="특" origin="국내산" startPrice={10000} />
						</div>
						<div style={{ marginTop: "10px", display: "flex", gap: "10px" }}>
							<button
								style={{ flex: 1, backgroundColor: "#10B981", color: "white", padding: "8px", borderRadius: "8px" }}
							>
								확정
							</button>
							<button
								style={{ flex: 1, backgroundColor: "#3B82F6", color: "white", padding: "8px", borderRadius: "8px" }}
							>
								다음 경매
							</button>
						</div>
					</div>
				)}
			</div>
		</div>
	);
};

export default WebRTCParticipantView;
