import { useEffect, useRef } from "react";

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
    username: `${TURNUSER}`,
    credential: `${TURNPASS}`,
  },
];

// 메시지 타입 정의
interface StartResponseMessage {
  type: "startResponse";
  sdpAnswer: string;
}

interface IceCandidateMessage {
  type: "iceCandidate";
  candidate: RTCIceCandidateInit;
}

export interface BidStatusMessage {
  type: "bidStatus";
  bidList: {
    userNickName: string;
    bidPrice: number;
  }[];
  currentHighestPrice: number;
  auctionId: number;
}

interface ErrorMessage {
  type: "error";
  message: string;
}

type WebSocketMessage =
  | StartResponseMessage
  | IceCandidateMessage
  | BidStatusMessage
  | ErrorMessage
  | { type: string; [key: string]: unknown };

export function useWebRTC(
  roomId: number,
  role: "host" | "participant",
  onBidUpdate?: (msg: BidStatusMessage) => void
) {
  const wsRef = useRef<WebSocket | null>(null);
  const pcRef = useRef<RTCPeerConnection | null>(null);
  const localVideoRef = useRef<HTMLVideoElement | null>(null);
  const remoteVideoRef = useRef<HTMLVideoElement | null>(null);
  const localStreamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    const ws = new WebSocket(SIGNALING_SERVER_URL);
    wsRef.current = ws;

    ws.onopen = async () => {
      const localStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
      localStreamRef.current = localStream;

      const pc = new RTCPeerConnection({ iceServers: ICE_SERVERS });
      pcRef.current = pc;

      localStream.getTracks().forEach((track) => pc.addTrack(track, localStream));

      pc.onicecandidate = (event) => {
        if (event.candidate) {
          sendMessage({ type: "onIceCandidate", roomId, candidate: event.candidate });
        }
      };

      pc.ontrack = (event) => {
        const stream = event.streams[0];
        if (remoteVideoRef.current && remoteVideoRef.current.srcObject !== stream) {
          remoteVideoRef.current.srcObject = stream;
        }
      };

      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);

      sendMessage({
        type: role,
        roomId,
        sdpOffer: offer.sdp,
      });

      if (localVideoRef.current) {
        localVideoRef.current.srcObject = localStream;
      }
    };

    ws.onmessage = async (msg) => {
      let data: WebSocketMessage;
      try {
        data = JSON.parse(msg.data) as WebSocketMessage;
      } catch (error) {
        console.error("❌ WebSocket JSON parse error:", error);
        return;
      }

      switch (data.type) {
        case "startResponse":
          if ("sdpAnswer" in data && typeof data.sdpAnswer === "string") {
            await pcRef.current?.setRemoteDescription(
              new RTCSessionDescription({ type: "answer", sdp: data.sdpAnswer })
            );
          }
          break;

        case "iceCandidate":
          if ("candidate" in data) {
            const candidateData = data.candidate as RTCIceCandidateInit;
            if (
              typeof candidateData.candidate === "string" &&
              typeof candidateData.sdpMid === "string" &&
              typeof candidateData.sdpMLineIndex === "number"
            ) {
              await pcRef.current?.addIceCandidate(new RTCIceCandidate(candidateData));
            }
          }
          break;

        case "bidStatus":
          if (onBidUpdate && "bidList" in data) {
            onBidUpdate(data as BidStatusMessage);
          }
          break;

        case "error":
          if ("message" in data) {
            console.error("❌ WebRTC error:", data.message);
          }
          break;

        default:
          console.warn("⚠️ Unhandled WebSocket message:", data);
      }
    };

    return () => {
      sendMessage({ type: "stop", roomId });
      wsRef.current?.close();
      pcRef.current?.close();
      pcRef.current = null;
      if (localStreamRef.current) {
        localStreamRef.current.getTracks().forEach((track) => track.stop());
        localStreamRef.current = null;
      }
    };
  }, [roomId, role]);

  const sendMessage = (msg: Record<string, unknown>) => {
    const ws = wsRef.current;
    if (!ws) return;
    const send = () => ws.send(JSON.stringify(msg));
    if (ws.readyState === WebSocket.CONNECTING) {
      ws.addEventListener("open", send, { once: true });
    } else if (ws.readyState === WebSocket.OPEN) {
      send();
    }
  };

  return {
    localVideoRef,
    remoteVideoRef,
    sendMessage,
  };
}
