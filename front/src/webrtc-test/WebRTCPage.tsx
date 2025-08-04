import React, { useEffect, useRef, useState } from "react";
import { useParams, useSearchParams, useNavigate } from "react-router-dom";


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

  const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null);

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
              new RTCSessionDescription({
                type: "answer",
                sdp: data.sdpAnswer,
              })
            );
          }
          break;
        case "iceCandidate":
          if (data.candidate) {
            await pcRef.current?.addIceCandidate(
              new RTCIceCandidate(data.candidate)
            );
          }
          break;
        default:
          break;
      }
    };

    return () => {
      cleanupRoom();
    };
  }, []);

  const sendWhenReady = (message: Record<string, unknown>) => {
    const ws = wsRef.current;
    if (!ws) return;

    const send = () => ws.send(JSON.stringify(message));

    if (ws.readyState === WebSocket.CONNECTING) {
      ws.addEventListener("open", send, { once: true });
    } else if (ws.readyState === WebSocket.OPEN) {
      send();
    } else {
      console.warn("WebSocket is not open or connecting. Message not sent.");
    }
  };

  const startLocalMedia = async () => {
    const isHost = role === "host";
    const localStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
    localStreamRef.current = localStream;

    const pc = new RTCPeerConnection({ iceServers: ICE_SERVERS });
    pcRef.current = pc;

    localStream.getTracks().forEach((track) => pc.addTrack(track, localStream));

    pc.onicecandidate = (event) => {
      if (event.candidate) {
        sendWhenReady({
          type: "onIceCandidate",
          roomId,
          candidate: event.candidate,
        });
      }
    };

    pc.ontrack = (event) => {
      const stream = event.streams[0];
      setRemoteStream(stream);

      if (role === "participant") {
        if (remoteVideoRef.current && remoteVideoRef.current.srcObject !== stream) {
          remoteVideoRef.current.srcObject = stream;
        }
      }

      if (role === "host") {
        if (remoteVideoRef.current && remoteVideoRef.current.srcObject !== stream) {
          remoteVideoRef.current.srcObject = stream;
        }
      }
    };

    const offer = await pc.createOffer();
    await pc.setLocalDescription(offer);

    sendWhenReady({
      type: isHost ? "host" : "participant",
      roomId,
      sdpOffer: offer.sdp,
    });

    if (localVideoRef.current) {
      localVideoRef.current.srcObject = localStream;
    }
  };

  const cleanupRoom = () => {
    sendWhenReady({ type: "stop", roomId });
    wsRef.current?.close();
    pcRef.current?.close();
    pcRef.current = null;
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach((track) => track.stop());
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
            style={{
              width: "100%",
              borderRadius: "12px",
              backgroundColor: "#000",
            }}
          />
          <div style={{ position: "absolute", top: 10, left: 10, background: "red", color: "white", padding: "5px 10px", borderRadius: "8px", fontWeight: "bold" }}>LIVE</div>
          <div style={{ position: "absolute", top: 10, right: 10, background: "#333", color: "white", padding: "5px 10px", borderRadius: "8px", fontSize: "14px" }}>시청자 {remoteStream ? 1 : 0}명</div>
          <div style={{ position: "absolute", bottom: 10, right: 10, color: "white", background: "rgba(0,0,0,0.6)", padding: "4px 8px", borderRadius: "8px", fontSize: "14px" }}>남은 시간 00:05:23</div>
        </div>

        <div style={{ marginTop: "20px" }}>
          <h2>프리미엄 사과 10kg</h2>
          <p>판매자: 김과수농장</p>
          <h3 style={{ color: "#F97316" }}>현재가 45,000원</h3>
          <div style={{ backgroundColor: "#F1F5F9", padding: "10px", borderRadius: "8px", margin: "10px 0" }}>
            <strong>손바닥 자동인식</strong>
            <p style={{ fontSize: "14px", margin: 0 }}>손바닥을 화면에 보이면 자동으로 입찰됩니다</p>
          </div>
          <button style={{ width: "100%", padding: "10px", backgroundColor: "#DC2626", color: "white", border: "none", borderRadius: "8px", fontSize: "16px" }}>
            수동 입찰하기
          </button>
          <button onClick={leaveRoom} style={{ width: "100%", marginTop: "10px", padding: "10px", backgroundColor: "#6B7280", color: "white", border: "none", borderRadius: "8px", fontSize: "16px" }}>
            방 나가기
          </button>
        </div>
      </div>

      <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: "20px" }}>
        <div style={{ backgroundColor: "#F8FAFC", padding: "15px", borderRadius: "12px" }}>
          <h3>입찰 현황</h3>
          <ul style={{ listStyle: "none", padding: 0 }}>
			<li style={{ display: "flex", justifyContent: "space-between" }}>
				<span>구매자*** - 45,000원</span>
				<span style={{ color: "#94A3B8", fontSize: "0.9em" }}>3초 전</span>
			</li>
			<li style={{ display: "flex", justifyContent: "space-between" }}>
				<span>구매자*** - 40,000원</span>
				<span style={{ color: "#94A3B8", fontSize: "0.9em" }}>10초 전</span>
			</li>
			<li style={{ display: "flex", justifyContent: "space-between" }}>
				<span>구매자*** - 35,000원</span>
				<span style={{ color: "#94A3B8", fontSize: "0.9em" }}>17초 전</span>
			</li>
  			<li style={{ display: "flex", justifyContent: "space-between" }}>
				<span>구매자*** - 30,000원</span>
				<span style={{ color: "#94A3B8", fontSize: "0.9em" }}>30초 전</span>
			</li>
          </ul>
        </div>

        {role === "host" && remoteStream && (
          <div>
            <h4>참가자 화면</h4>
            <video
              autoPlay
              playsInline
              muted
              style={{ width: "100%", border: "2px solid red", borderRadius: "8px" }}
              ref={(el) => {
                if (el && el.srcObject !== remoteStream) {
                  el.srcObject = remoteStream;
                }
              }}
            />
          </div>
        )}

        {role === "participant" && (
          <div>
            <h4>내 화면</h4>
            <video
              ref={localVideoRef}
              autoPlay
              playsInline
              muted
              style={{ width: "100%", border: "2px solid green", borderRadius: "8px" }}
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default WebRTCParticipantView;
