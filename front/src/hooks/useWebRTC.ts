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
  { urls: "stun:stun3.l.google.com:19302" },
  { urls: "stun:stun4.l.google.com:19302" },
  ...(EC2_PUBLIC_IP && TURNUSER && TURNPASS
    ? [
        {
          urls: [
            `turn:${EC2_PUBLIC_IP}:3478?transport=udp`,
            `turn:${EC2_PUBLIC_IP}:3478?transport=tcp`,
          ],
          username: `${TURNUSER}`,
          credential: `${TURNPASS}`,
        },
      ]
    : []),
];

interface OfferMessage {
  type: "offer";
  sdpOffer: string;
  roomId: number;
}

interface AnswerMessage {
  type: "answer";
  sdpAnswer: string;
}

interface IceCandidateMessage {
  type: "iceCandidate";
  candidate: RTCIceCandidateInit;
}

interface NewParticipantArrivedMessage {
  type: "newParticipantArrived";
  userId: string;
}

export interface BidStatusMessage {
  type: "bidStatusUpdate";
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
  | OfferMessage
  | AnswerMessage
  | IceCandidateMessage
  | NewParticipantArrivedMessage
  | BidStatusMessage
  | ErrorMessage
  | { type: string; [key: string]: unknown };

export function useWebRTC(
  roomId: number,
  role: "host" | "participant",
  onBidUpdate?: (msg: BidStatusMessage) => void
) {
  const answeredRef = useRef(false);
  const wsRef = useRef<WebSocket | null>(null);
  const pcRef = useRef<RTCPeerConnection | null>(null);
  const localVideoRef = useRef<HTMLVideoElement | null>(null);
  const remoteVideoRef = useRef<HTMLVideoElement | null>(null);
  const localStreamRef = useRef<MediaStream | null>(null);
  const pendingCandidatesRef = useRef<RTCIceCandidateInit[]>([]);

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

  const processPendingCandidates = async () => {
    if (!pcRef.current) return;
    while (pendingCandidatesRef.current.length > 0) {
      const candidate = pendingCandidatesRef.current.shift();
      if (candidate) {
        try {
          await pcRef.current.addIceCandidate(new RTCIceCandidate(candidate));
          console.log("✅ Pending ICE candidate added successfully");
        } catch (err) {
          console.error("❌ Failed to add pending ICE candidate:", err);
        }
      }
    }
  };

  useEffect(() => {
    const connectWebSocket = () => {
      const ws = new WebSocket(SIGNALING_SERVER_URL);
      wsRef.current = ws;

      ws.onopen = async () => {
        try {
          const localStream = await navigator.mediaDevices.getUserMedia({
            video: true,
            audio: false,
          });
          localStreamRef.current = localStream;

          if (localVideoRef.current) {
            localVideoRef.current.srcObject = localStream;
          }

          const pc = new RTCPeerConnection({ iceServers: ICE_SERVERS });
          pcRef.current = pc;

          localStream.getTracks().forEach((track) =>
            pc.addTrack(track, localStream)
          );

          pc.onicecandidate = (event) => {
            if (event.candidate) {
              sendMessage({
                type: "onIceCandidate",
                roomId,
                candidate: event.candidate,
              });
            }
          };

          pc.ontrack = (event) => {
            const stream = event.streams[0];
            if (remoteVideoRef.current) {
              remoteVideoRef.current.srcObject = stream;
            }
          };

          if (role === "participant") {
            const offer = await pc.createOffer();
            await pc.setLocalDescription(offer);
            sendMessage({ type: "participant", roomId, sdpOffer: offer.sdp });
          } else {
            const offer = await pc.createOffer();
            await pc.setLocalDescription(offer);
            sendMessage({ type: "host", roomId, sdpOffer: offer.sdp });
          }
        } catch (error) {
          console.error("❌ Failed to initialize WebRTC:", error);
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
            if (pcRef.current && !answeredRef.current) {
              await pcRef.current.setRemoteDescription(
                new RTCSessionDescription({
                  type: "answer",
                  sdp: data.sdpAnswer,
                })
              );
              await processPendingCandidates();
              answeredRef.current = true;
            }
            break;

          case "offer":
            if (role === "host" && pcRef.current) {
              await pcRef.current.setRemoteDescription(
                new RTCSessionDescription({
                  type: "offer",
                  sdp: data.sdpOffer,
                })
              );
              await processPendingCandidates();
              const answer = await pcRef.current.createAnswer();
              await pcRef.current.setLocalDescription(answer);
              sendMessage({
                type: "answer",
                roomId,
                sdpAnswer: answer.sdp,
              });
            }
            break;

          case "answer":
            if (role === "participant" && pcRef.current && !answeredRef.current) {
              await pcRef.current.setRemoteDescription(
                new RTCSessionDescription({
                  type: "answer",
                  sdp: data.sdpAnswer,
                })
              );
              await processPendingCandidates();
              answeredRef.current = true;
            }
            break;

          case "iceCandidate":
            if ("candidate" in data) {
              const candidateData = data.candidate as RTCIceCandidateInit;
              if (pcRef.current && pcRef.current.remoteDescription) {
                await pcRef.current.addIceCandidate(new RTCIceCandidate(candidateData));
              } else {
                pendingCandidatesRef.current.push(candidateData);
              }
            }
            break;

          case "newParticipantArrived":
            console.log("👤 New participant:", data.userId);
            break;

          case "bidStatusUpdate":
            if ("bidListJson" in data && typeof data.bidListJson === "string") {
              try {
                const parsedList = JSON.parse(data.bidListJson);
                onBidUpdate?.({
                  type: "bidStatusUpdate",
                  bidList: parsedList,
                  currentHighestPrice: Number(data.currentHighestPrice),
                  auctionId: Number(data.auctionId),
                });
              } catch (err) {
                console.error("❌ Failed to parse bidListJson:", err);
              }
            } else {
              console.warn("⚠️ bidStatusUpdate message is malformed:", data);
            }
            break;

          case "error":
            console.error("❌ WebRTC error:", (data as ErrorMessage).message || "Unknown error");
            break;

          default:
            console.warn("⚠️ Unhandled WebSocket message:", data);
        }
      };

      ws.onerror = (err) => {
        console.error("❌ WebSocket ERROR", err);
        setTimeout(connectWebSocket, 3000);
      };

      ws.onclose = (e) => {
        console.log("🔌 WebSocket CLOSED", e.code, e.reason || "No reason");
        if (e.code !== 1000) {
          setTimeout(connectWebSocket, 3000);
        }
      };
    };

    connectWebSocket();

    return () => {
      if (wsRef.current?.readyState === WebSocket.OPEN) {
        sendMessage({ type: "stop", roomId });
        wsRef.current.close();
      }
      pcRef.current?.close();
      pcRef.current = null;
      localStreamRef.current?.getTracks().forEach((t) => t.stop());
      localStreamRef.current = null;
      pendingCandidatesRef.current = [];
    };
  }, [roomId, role]);

  return { localVideoRef, remoteVideoRef, sendMessage };
}
