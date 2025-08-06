// LiveHostView.tsx
import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import LiveAuctionCard from "../../../components/Live/LiveAuctionCard";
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

const LiveHostView: React.FC = () => {
  const { id } = useParams();
  const roomId = Number(id);
  const navigate = useNavigate();

  const [liveData, setLiveData] = useState<LiveData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const { localVideoRef } = useWebRTC(roomId, "host");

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

  const leaveRoom = () => {
    navigate("/live");
  };

  return (
    <div style={{ display: "flex", padding: "20px", gap: "20px" }}>
      <div style={{ flex: 2 }}>
        <div style={{ position: "relative" }}>
          <video
            ref={localVideoRef}
            autoPlay
            playsInline
            muted
            style={{ width: "100%", borderRadius: "12px", backgroundColor: "#000" }}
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
              <p>라이브 제목: {liveData.title}</p>
              <p style={{ fontSize: "14px", color: "#666" }}>시작 버튼을 눌러 경매를 시작하세요</p>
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

        <button
          onClick={leaveRoom}
          style={{ backgroundColor: "#F87171", color: "white", width: "100%", padding: "12px", borderRadius: "8px", marginTop: "10px", fontSize: "16px" }}
        >
          라이브 종료하기
        </button>
      </div>

      <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: "20px" }}>
        <div>
          <h4>예정된 경매</h4>
          {liveData && liveData.auctions.map((auction) => (
            <LiveAuctionCard
              key={auction.id}
              productName={auction.product.name}
              weight={Number(auction.product.weight) * auction.amount}
              grade={auction.product.grade}
              origin={auction.product.origin}
              startPrice={auction.startPrice}
            />
          ))}
          <div style={{ marginTop: "10px", display: "flex", gap: "10px" }}>
            <button style={{ flex: 1, backgroundColor: "#10B981", color: "white", padding: "8px", borderRadius: "8px" }}>
              확정
            </button>
            <button style={{ flex: 1, backgroundColor: "#3B82F6", color: "white", padding: "8px", borderRadius: "8px" }}>
              다음 경매
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LiveHostView;
