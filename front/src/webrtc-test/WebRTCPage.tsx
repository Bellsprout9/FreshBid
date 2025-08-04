import React, { useEffect, useRef } from "react";
import { useParams, useSearchParams } from "react-router-dom";


const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
const SERVER_URL = import.meta.env.VITE_SERVER_URL;
const SIGNALING_SERVER_URL = `${protocol}//${SERVER_URL}/api/call`; // WebSocket 서버

const EC2_PUBLIC_IP = import.meta.env.VITE_EC2_PUBLIC_IP;
const TURNUSER = import.meta.env.VITE_TURNUSER;
const TURNPASS = import.meta.env.VITE_TURNPASS;
const ICE_SERVERS: RTCIceServer[] = [
	{ urls: "stun:stun.l.google.com:19302" },
	{ urls: "stun:stun1.l.google.com:19302" },
	{ urls: "stun:stun2.l.google.com:19302" },
	{
		urls: [`turn:${EC2_PUBLIC_IP}:3478?transport=udp`, `turn:${EC2_PUBLIC_IP}:3478?transport=tcp`],
		username: `${TURNUSER}`,
		credential: `${TURNPASS}`,
	},
];

const WebRTCPage: React.FC = () => {
	const { id } = useParams(); // roomId
	const roomId = Number(id);
	const [searchParams] = useSearchParams();
	const role = searchParams.get("type"); // host | participant

	const wsRef = useRef<WebSocket | null>(null);
	const localVideoRef = useRef<HTMLVideoElement>(null);

	// 참가자가 보는 호스트 영상
	const remoteHostVideoRef = useRef<HTMLVideoElement>(null);

	// 호스트가 참가자 화면을 볼 경우 (Kurento가 양방향 연결이므로 가능)
	// const [remoteStreams, setRemoteStreams] = useState<{id: string | undefined, stream: MediaStream}[]>([]);

	const localStreamRef = useRef<MediaStream | null>(null);

	// ✅ 서버와 연결되는 PeerConnection 1개만 유지
	const pcRef = useRef<RTCPeerConnection | null>(null);

	useEffect(() => {
		const ws = new WebSocket(SIGNALING_SERVER_URL);
		wsRef.current = ws;

		ws.onopen = async () => {
			console.log("✅ WebSocket connected");

			// 로컬 카메라/마이크 시작 후 서버와 연결
			if (role !== null) {
				await startLocalMedia(role === "host");
			}
		};

		ws.onmessage = async (msg) => {
			const data = JSON.parse(msg.data);
			console.log("📩 Received:", data);

			switch (data.type) {
				case "startResponse":
					await handleStartResponse(data);
					break;
				case "iceCandidate":
					handleRemoteIceCandidate(data);
					break;
				case "leaveParticipant":
					// removeParticipant(data);
					break;

				case "error":
					console.error("❌ Error:", data.message);
					break;

				default:
					console.warn("⚠ Unknown message type:", data.type);
					break;
			}
		};

		ws.onclose = () => console.log("❌ WebSocket closed");
		ws.onerror = (event) => console.error("WebSocket error:", event);

		return () => {
			//   leaveRoom();
			ws.close();
		};
	}, []);

	/** ✅ 로컬 스트림 + 서버와 PeerConnection 연결 */
	const startLocalMedia = async (isHost: boolean) => {
		const localStream = await navigator.mediaDevices.getUserMedia({
			video: true,
			audio: false,
		});
		localStreamRef.current = localStream;

		// 내 화면 미리보기
		if (localVideoRef.current) {
			localVideoRef.current.srcObject = localStream;
		}

		// 서버와 연결할 PeerConnection 생성
		const pc = createPeerConnection();
		pcRef.current = pc;

		// 로컬 트랙을 PeerConnection에 추가
		localStream.getTracks().forEach((track) => pc.addTrack(track, localStream));

		// 서버로 보낼 Offer 생성
		const offer = await pc.createOffer();
		await pc.setLocalDescription(offer);

		// 호스트/참가자 구분해서 서버에 전송
		wsRef.current?.send(
			JSON.stringify({
				type: isHost ? "host" : "participant",
				roomId,
				sdpOffer: offer.sdp,
			})
		);
	};

	/** ✅ 서버와 PeerConnection 생성 */
	const createPeerConnection = () => {
		const pc = new RTCPeerConnection({ iceServers: ICE_SERVERS });

		// 내 ICE Candidate를 서버에 전달
		pc.onicecandidate = (event) => {
			if (event.candidate) {
				wsRef.current?.send(
					JSON.stringify({
						type: "onIceCandidate",
						roomId,
						candidate: event.candidate,
					})
				);
			}
		};

		// 서버에서 온 트랙(=상대방 미디어 스트림)
		pc.ontrack = (event) => {
			console.log("🎥 Remote stream received from server");
			const stream = event.streams[0];
			// if (role === "host") {
			//   const newStream = event.streams[0];
			//   console.log("📥 ontrack fired - stream.id:", newStream.id);
			//   setRemoteStreams((prev) => {
			//     const alreadyExists = prev.some(p => p.stream.id === newStream.id);
			//     if (!alreadyExists) {
			//       return [...prev, { id: newStream.id, stream: newStream }];
			//     }
			//     return prev;
			//   });
			// } else {
			//   // 참가자 → 호스트 영상 1개만
			if (remoteHostVideoRef.current) {
				remoteHostVideoRef.current.srcObject = stream;
			}
			// }
		};

		return pc;
	};

	/** ✅ 서버가 보낸 SDP Answer 처리 */
	interface StartResponseData {
		sdpAnswer: string;
		[type: string]: unknown;
	}
	const handleStartResponse = async (data: StartResponseData) => {
		const pc = pcRef.current;
		if (!pc) return;

		await pc.setRemoteDescription(new RTCSessionDescription({ type: "answer", sdp: data.sdpAnswer }));
	};

	/** ✅ 서버가 보낸 ICE Candidate 처리 */
	const handleRemoteIceCandidate = (data: { candidate: RTCIceCandidateInit }) => {
		const pc = pcRef.current;
		if (!pc) return;

		const candidate = new RTCIceCandidate({
			candidate: data.candidate.candidate,
			sdpMid: data.candidate.sdpMid,
			sdpMLineIndex: data.candidate.sdpMLineIndex,
		});
		pc.addIceCandidate(candidate);
	};

	/** ✅ 방 나가기 */
	const leaveRoom = () => {
		wsRef.current?.send(
			JSON.stringify({
				type: "stop",
				roomId,
			})
		);

		// PeerConnection 정리
		pcRef.current?.close();
		pcRef.current = null;

		// 카메라/마이크 끄기
		if (localStreamRef.current) {
			localStreamRef.current.getTracks().forEach((track) => track.stop());
			localStreamRef.current = null;
		}

		remoteHostVideoRef.current = null;
	};

	// const removeParticipant = (data: any) => {
	// 	if(role === "host") {
	// 	  setRemoteStreams(prev => prev.filter(p => p.id !== data.userId));
	// 	}
	// };

	return (
		<div style={{ padding: "20px" }}>
			<h2>Room #{roomId}</h2>
			<p>Role: {role === "host" ? "HOST" : "PARTICIPANT"}</p>

			<div style={{ display: "flex", gap: "20px" }}>
				{/* 내 화면 */}
				<div>
					<h3>My Video</h3>
					<video ref={localVideoRef} autoPlay playsInline muted style={{ width: "300px", border: "2px solid green" }} />
				</div>

				{/* 참가자가 보는 호스트 화면 */}
				{/* {role !== "host" && ( */}
				<div>
					<h3>Remote Video</h3>
					<video ref={remoteHostVideoRef} autoPlay playsInline style={{ width: "300px", border: "2px solid blue" }} />
				</div>
				{/* )} */}

				{/* 호스트가 참가자들의 화면을 보는 경우 */}
				{/* {role === "host" && (
          <div>
            <h3>Participants</h3>
            <div style={{ display: "grid", gap: "10px" }}>
              {remoteStreams.map(({ id, stream }) => (
                <video
                  key={id}
                  autoPlay
                  playsInline
                  style={{ width: "200px", border: "2px solid red" }}
                  ref={(el) => {
                    if (el && el.srcObject !== stream) {
                      el.srcObject = stream;
                    }
                  }}
                />
              ))}
            </div>
          </div>
        )} */}
			</div>

			<button onClick={leaveRoom}>Leave Room</button>
		</div>
	);
};

export default WebRTCPage;
