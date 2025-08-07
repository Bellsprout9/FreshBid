import React, { useEffect, useRef, useState } from "react";
import { useParams, useSearchParams, useNavigate } from "react-router-dom";
import LiveAuctionCard from "../components/Live/LiveAuctionCard";
import axiosInstance from "../api/axiosInstance";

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

// Interfaces
interface Product {
  id: number;
  name: string;
  origin: string;
  weight: string;
  reprImgSrc: string;
  description: string;
  grade: string;
  createdAt: string;
  userId: number;
  username: string;
  categoryId: number;
  categoryName: string;
}

interface Auction {
  id: number;
  startPrice: number;
  amount: number;
  status: string;
  createdAt: string;
  product: Product;
}

interface Seller {
  sellerId: number;
  nickname: string;
}

interface LiveData {
  id: number;
  seller: Seller;
  title: string;
  startDate: string;
  endDate: string;
  auctions: Auction[];
}

interface ApiResponse {
  success: boolean;
  message: string;
  data: LiveData;
}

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

  // const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null);
  const [liveData, setLiveData] = useState<LiveData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch live data
  useEffect(() => {
    setLoading(true);
    axiosInstance.get<ApiResponse>(`/auction/live/${roomId}`)
      .then(response => {
        setLiveData(response.data.data);
        setLoading(false);
      })
      .catch(err => {
        console.error('❌ 라이브 정보 불러오기 실패:', err);
        setError('라이브 정보를 불러오는데 실패했습니다.');
        setLoading(false);
      });
  }, [roomId]);

  // WebRTC setup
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
            await pcRef.current?.addIceCandidate(new RTCIceCandidate(data.candidate));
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
      // setRemoteStream(stream);

      if (remoteVideoRef.current && remoteVideoRef.current.srcObject !== stream) {
        remoteVideoRef.current.srcObject = stream;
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
      {/* 왼쪽 영상 & 본문 */}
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
          <div style={{ position: "absolute", top: 10, left: 10, background: "red", color: "white", padding: "5px 10px", borderRadius: "8px", fontWeight: "bold" }}>
            LIVE
          </div>
        </div>

        <div style={{ padding: "10px 0" }}>
          {loading ? (
            <p>라이브 정보 로딩 중...</p>
          ) : error ? (
            <p style={{ color: "red" }}>{error}</p>
          ) : liveData ? (
            <>
              <p>라이브 제목: {liveData.title} <span title="설명 툴팁">❕</span></p>
              <p style={{ fontSize: "14px", color: "#666" }}>수신호로 편하게 입찰해보세요!</p>
              {liveData.auctions.length > 0 && (
                <LiveAuctionCard
                  productName={liveData.auctions[0].product.name}
                  weight={Number(liveData.auctions[0].product.weight) * liveData.auctions[0].amount}
                  grade={liveData.auctions[0].product.grade}
                  origin={liveData.auctions[0].product.origin}
                  startPrice={liveData.auctions[0].startPrice}
                />
              )}
            </>
          ) : (
            <p>라이브 정보가 없습니다.</p>
          )}
        </div>

        {/* 역할별 하단 버튼 */}
        {role === "participant" && (
          <div>
            <button style={{ backgroundColor: "#6B7280", color: "white", width: "100%", padding: "12px", borderRadius: "8px", fontSize: "16px" }}>
              수동 입찰
            </button>
            <button
              onClick={leaveRoom}
              style={{ backgroundColor: "#F87171", color: "white", width: "100%", padding: "12px", borderRadius: "8px", marginTop: "10px", fontSize: "16px" }}
            >
              라이브 나가기
            </button>
          </div>
        )}

        {role === "host" && (
          <button
            onClick={leaveRoom}
            style={{ backgroundColor: "#F87171", color: "white", width: "100%", padding: "12px", borderRadius: "8px", marginTop: "10px", fontSize: "16px" }}
          >
            라이브 종료하기
          </button>
        )}
      </div>

      {/* 오른쪽 사이드바 */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: "20px" }}>
        {/* 입찰 현황 */}
        <div style={{ backgroundColor: "#F8FAFC", padding: "15px", borderRadius: "12px" }}>
          <h3>입찰현황</h3>
          <ul style={{ listStyle: "none", padding: 0 }}>
            <li style={{ display: "flex", justifyContent: "space-between" }}>
              <span>*** 유저</span>
              <span style={{ color: "#22C55E" }}>55000원</span>
            </li>
            <li style={{ display: "flex", justifyContent: "space-between" }}>
              <span>*** 유저</span>
              <span style={{ color: "#22C55E" }}>55000원</span>
            </li>
            <li style={{ display: "flex", justifyContent: "space-between" }}>
              <span>*** 유저</span>
              <span style={{ color: "#22C55E" }}>55000원</span>
            </li>
          </ul>
        </div>

        {/* participant의 내 화면 */}
        {role === "participant" && (
          <div>
            <h4>[내 화면]</h4>
            <video
              ref={localVideoRef}
              autoPlay
              playsInline
              muted
              style={{ width: "100%", border: "1px solid #ccc", borderRadius: "8px" }}
            />
          </div>
        )}

        {/* host의 예정된 경매 */}
        {role === "host" && liveData && (
          <div>
            <h4>예정된 경매</h4>
            <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              {liveData.auctions.map((auction) => (
                <LiveAuctionCard
                  key={auction.id}
                  productName={auction.product.name}
                  weight={Number(auction.product.weight) * auction.amount}
                  grade={auction.product.grade}
                  origin={auction.product.origin}
                  startPrice={auction.startPrice}
                />
              ))}
            </div>
            <div style={{ marginTop: "10px", display: "flex", gap: "10px" }}>
              <button style={{ flex: 1, backgroundColor: "#10B981", color: "white", padding: "8px", borderRadius: "8px" }}>
                확정
              </button>
              <button style={{ flex: 1, backgroundColor: "#3B82F6", color: "white", padding: "8px", borderRadius: "8px" }}>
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
