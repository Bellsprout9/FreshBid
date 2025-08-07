import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import LiveAuctionCard from "../../../components/Live/LiveAuctionCard";
import BidList from "../../../components/Live/BidList";
import AuctionList from "../../../components/Live/AuctionList";
import BidModal from "../../../components/Live/BidModal";
import axiosInstance from "../../../api/axiosInstance";
import { useWebRTC } from "../../../hooks/useWebRTC";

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

interface BidListItem {
  userNickName: string;
  bidPrice: number;
  bidTime?: string;
}

const LiveParticipantView: React.FC = () => {
  const { id } = useParams();
  const roomId = Number(id);
  const navigate = useNavigate();

  const [liveData, setLiveData] = useState<LiveData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [bids, setBids] = useState<BidListItem[]>([]);
  const [showModal, setShowModal] = useState<boolean>(false);

  const { localVideoRef, remoteVideoRef, sendMessage } = useWebRTC(
    roomId,
    "participant",
    (msg) => {
      console.log("💰 WebSocket 메시지 수신:", msg);
      if (msg.type === "bidStatusUpdate") {
        if (Array.isArray(msg.bidList)) {
          console.log("✅ bidList 직접 사용:", msg.bidList);
          setBids(msg.bidList);
        } else {
          console.warn("⚠️ bidList가 없습니다:", msg);
        }
      } else if (msg.type === "startAuctionResult") {
        console.log("🎯 [PARTICIPANT] 경매 시작 결과 수신:", msg);
        if (msg.success) {
          console.log("✅ [PARTICIPANT] 경매 시작 성공 - 알림 표시");
          alert("경매가 시작되었습니다!");
          // 라이브 데이터 새로고침
          refreshLiveData();
        } else {
          console.log("❌ [PARTICIPANT] 경매 시작 실패:", msg.message);
          alert("경매 시작에 실패했습니다: " + msg.message);
        }
      } else if (msg.type === "stopAuctionResult") {
        console.log("🎯 [PARTICIPANT] 경매 종료 결과 수신:", msg);
        if (msg.success) {
          console.log("✅ [PARTICIPANT] 경매 종료 성공 - 알림 표시");
          alert("경매가 종료되었습니다!");
          // 라이브 데이터 새로고침
          refreshLiveData();
        } else {
          console.log("❌ [PARTICIPANT] 경매 종료 실패:", msg.message);
          alert("경매 종료에 실패했습니다: " + msg.message);
        }
      } else {
        console.log("📝 [PARTICIPANT] 기타 메시지:", msg.type);
      }
    }
  );

  const refreshLiveData = () => {
    setLoading(true);
    axiosInstance
      .get<ApiResponse>(`/auction/live/${roomId}`)
      .then((response) => {
        setLiveData(response.data.data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("❌ 라이브 정보 새로고침 실패:", err);
        setLoading(false);
      });
  };

  useEffect(() => {
    setLoading(true);
    axiosInstance
      .get<ApiResponse>(`/auction/live/${roomId}`)
      .then((response) => {
        setLiveData(response.data.data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("❌ 라이브 정보 불러오기 실패:", err);
        setError("라이브 정보를 불러오는데 실패했습니다.");
        setLoading(false);
      });
  }, [roomId]);

  const leaveRoom = () => {
    navigate("/live");
  };

  const handleSubmitBid = (amount: number) => {
    console.log("💰 입찰 전송: ", amount);
    if (!currentAuction) {
      alert("경매 정보를 찾을 수 없습니다.");
      return;
    }
    if (currentAuction.status !== "IN_PROGRESS") {
      alert("진행 중인 경매가 아닙니다.");
      return;
    }
    sendMessage({
      type: "submitBid",
      roomId,
      auctionId: currentAuction.id,
      bidPrice: amount,
      userId: 1, // TODO: 실제 로그인한 유저 ID로 교체
    });
  };

  const currentAuction = liveData?.auctions.find((a) => a.status === "IN_PROGRESS") || liveData?.auctions[0];

  const latestBidPrice = bids.length > 0
    ? Math.max(...bids.map(b => b.bidPrice))
    : currentAuction?.startPrice ?? 0;

  console.log("🟡 최신 입찰가 latestBidPrice:", latestBidPrice);

  return (
    <div style={{ display: "flex", padding: "20px", gap: "20px" }}>
      <div style={{ flex: 2 }}>
        <div style={{ position: "relative" }}>
          <video
            ref={remoteVideoRef}
            autoPlay
            playsInline
            style={{ 
              width: "100%", 
              height: "400px",
              borderRadius: "12px", 
              backgroundColor: "#000",
              objectFit: "cover"
            }}
            onLoadedMetadata={() => console.log("✅ 원격 비디오 메타데이터 로드됨")}
            onCanPlay={() => console.log("✅ 원격 비디오 재생 가능")}
            onPlay={() => console.log("🎬 원격 비디오 재생 시작됨")}
            onError={(e) => console.error("❌ 원격 비디오 에러:", e)}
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
            호스트 화면
          </div>
        </div>

        <div style={{ padding: "10px 0" }}>
          {loading ? (
            <p>라이브 정보 로딩 중...</p>
          ) : error ? (
            <p style={{ color: "red" }}>{error}</p>
          ) : liveData ? (
            <>
              <p>라이브 제목: {liveData.title}</p>
              <p style={{ fontSize: "14px", color: "#666" }}>
                수신호로 편하게 입찰해보세요!
              </p>
              {currentAuction && (
                <>
                  <LiveAuctionCard
                    productName={currentAuction.product.name}
                    weight={Number(currentAuction.product.weight) * currentAuction.amount}
                    grade={currentAuction.product.grade}
                    origin={currentAuction.product.origin}
                    startPrice={currentAuction.startPrice}
                  />
                  <div style={{ marginTop: "8px", padding: "8px", borderRadius: "4px", backgroundColor: "#f3f4f6" }}>
                    <p style={{ fontSize: "14px", color: "#374151", margin: "0" }}>
                      📊 경매 상태: <strong>
                        {currentAuction.status === "IN_PROGRESS" 
                          ? "진행 중" 
                          : "대기 중"}
                      </strong>
                    </p>
                  </div>
                </>
              )}
              <p style={{ marginTop: "8px", fontSize: "16px" }}>
                🔁 최신 입찰가: <strong>{latestBidPrice.toLocaleString()}원</strong>
              </p>
            </>
          ) : (
            <p>라이브 정보가 없습니다.</p>
          )}
        </div>

        <div>
          <button
            onClick={() => setShowModal(true)}
            disabled={!currentAuction || currentAuction.status !== "IN_PROGRESS"}
            style={{
              backgroundColor: currentAuction?.status === "IN_PROGRESS" ? "#6B7280" : "#d1d5db",
              color: "white",
              width: "100%",
              padding: "12px",
              borderRadius: "8px",
              fontSize: "16px",
              cursor: currentAuction?.status === "IN_PROGRESS" ? "pointer" : "not-allowed",
              opacity: currentAuction?.status === "IN_PROGRESS" ? 1 : 0.6,
            }}
          >
            {currentAuction?.status === "IN_PROGRESS" 
              ? "수동 입찰" 
              : "경매 대기 중"}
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
      </div>

      <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: "20px" }}>
        <BidList bids={bids} />

        {liveData && (
          <div>
            <h4 className="text-lg font-bold mb-2">경매 리스트</h4>
            <AuctionList auctions={liveData.auctions} />
          </div>
        )}

        <div>
          <h4 style={{ marginBottom: "8px", fontSize: "16px", fontWeight: "bold" }}>내 화면</h4>
          <video
            ref={localVideoRef}
            autoPlay
            playsInline
            muted
            style={{
              width: "100%",
              border: "2px solid #ccc",
              borderRadius: "8px",
              backgroundColor: "#000",
            }}
            onLoadedMetadata={() => console.log("✅ 로컬 비디오 메타데이터 로드됨")}
            onCanPlay={() => console.log("✅ 로컬 비디오 재생 가능")}
            onError={(e) => console.error("❌ 로컬 비디오 에러:", e)}
          />
        </div>
      </div>

      {showModal && currentAuction && currentAuction.status === "IN_PROGRESS" && (
        <BidModal
          key={`modal-${latestBidPrice}`} // 중요!
          currentPrice={latestBidPrice}
          productName={currentAuction.product.name}
          weight={Number(currentAuction.product.weight) * currentAuction.amount}
          onClose={() => setShowModal(false)}
          onSubmit={handleSubmitBid}
        />
      )}
    </div>
  );
};

export default LiveParticipantView;
