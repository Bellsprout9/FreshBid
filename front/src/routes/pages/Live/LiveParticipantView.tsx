import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import LiveAuctionCard from "../../../components/Live/LiveAuctionCard";
import BidList from "../../../components/Live/BidList";
import AuctionList from "../../../components/Live/AuctionList";
import BidModal from "../../../components/Live/BidModal";
import axiosInstance from "../../../api/axiosInstance";
import { useWebRTC } from "../../../hooks/useWebRTC";
import type { BidStatusMessage } from "../../../hooks/useWebRTC";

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
    (msg: BidStatusMessage & { bidListJson?: string }) => {
      console.log("💰 BidStatusMessage 수신:", msg);
      if (msg.type === "bidStatusUpdate") {
        if (typeof msg.bidListJson === "string") {
          try {
            const bidList = JSON.parse(msg.bidListJson);
            console.log("✅ bidListJson 파싱 성공:", bidList);
            setBids(bidList);
          } catch (e) {
            console.error("❌ bidListJson 파싱 실패:", e);
          }
        } else if (Array.isArray(msg.bidList)) {
          console.log("✅ bidList 직접 사용:", msg.bidList);
          setBids(msg.bidList);
        } else {
          console.warn("⚠️ bidList가 없습니다:", msg);
        }
      }
    }
  );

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
    if (!currentAuction) return;
    sendMessage({
      type: "submitBid",
      roomId,
      auctionId: currentAuction.id,
      bidPrice: amount,
      userId: 1, // TODO: 실제 로그인한 유저 ID로 교체
    });
  };

  const currentAuction = liveData?.auctions[0];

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
                <LiveAuctionCard
                  productName={currentAuction.product.name}
                  weight={Number(currentAuction.product.weight) * currentAuction.amount}
                  grade={currentAuction.product.grade}
                  origin={currentAuction.product.origin}
                  startPrice={currentAuction.startPrice}
                />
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

      {showModal && currentAuction && (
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
