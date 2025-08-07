import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import LiveAuctionCard from "../../../components/Live/LiveAuctionCard";
import BidList from "../../../components/Live/BidList";
import AuctionList from "../../../components/Live/AuctionList";
import axiosInstance from "../../../api/axiosInstance";
import { useWebRTC } from "../../../hooks/useWebRTC";
import freshCheckApiInstance from "../../../api/freshCheckApiInstance";
import FreshCheckLoadingModal from "../../../components/Live/FreshCheckLoadingModal";

// 타입 정의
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

interface FreshCheckApiResponse {
  freshness: string;
  prediction: number;
  type: string;
}

interface BidListItem {
  userNickName: string;
  bidPrice: number;
}

const LiveHostView: React.FC = () => {
  const { id } = useParams();
  const roomId = Number(id);
  const navigate = useNavigate();

  const [liveData, setLiveData] = useState<LiveData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [freshCheckLoading, setFreshCheckLoading] = useState<boolean>(false);
  const [freshNess, setFreshNess] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [bids, setBids] = useState<BidListItem[]>([]);

  const currentAuction = liveData?.auctions.find((a) => a.status === "IN_PROGRESS") || liveData?.auctions[0];

  const { localVideoRef, remoteVideoRef, sendMessage } = useWebRTC(
    roomId,
    "host",
    (msg) => {
      console.log("💰 BidStatusMessage 수신:", msg);
      if (msg.type === "bidStatusUpdate") {
        setBids(msg.bidList);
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
        console.error("❌ 라이브 정보 로딩 실패:", err);
        setError("라이브 정보를 불러오는데 실패했습니다.");
        setLoading(false);
      });
  }, [roomId]);

  const leaveRoom = () => {
    navigate("/live");
  };

  const startAuction = () => {
    if (!liveData) return;
    const auctionToStart = liveData.auctions.find((a) => a.status === "SCHEDULED");
    if (!auctionToStart) {
      alert("시작할 수 있는 경매가 없습니다.");
      return;
    }
    sendMessage({
      type: "startAuction",
      roomId: liveData.id,
      auctionId: auctionToStart.id,
      sellerId: liveData.seller.sellerId,
    });
  };

  const freshCheck = () => {
    setFreshNess(null);
    const canvas = document.createElement('canvas');
    if(!localVideoRef.current) return;
    canvas.width = localVideoRef.current.videoWidth;
    canvas.height = localVideoRef.current.videoHeight;
    
    const ctx = canvas.getContext('2d');
    ctx.drawImage(localVideoRef.current, 0, 0, canvas.width, canvas.height);

    // Blob 형태로 변환 (image/jpeg or image/png 가능)
    canvas.toBlob(async (blob) => {
      const formData = new FormData();
      formData.append('image', blob, 'capture.jpg');

      try {
        setFreshCheckLoading(true);
        const response = await freshCheckApiInstance.post('/classify', formData);
        console.log('서버 응답:', response.data);

        setFreshCheckLoading(false);
        if(response.data.freshness === "The item is VERY FRESH!") {
          console.log("very fresh");
          setFreshNess(2);
        } else if(response.data.freshness === "The item is FRESH") {
          console.log("fresh");
          setFreshNess(1);
        } else if(response.data.freshness === "The item is NOT FRESH") {
          setFreshNess(0);
        } else {
          setFreshNess(-1);   //신선도 파악 불가!
        }
      } catch (error) {
        setFreshCheckLoading(false);
        console.error('업로드 실패:', error);
      }
    }, 'image/jpeg');
  };

  return (
    <div style={{ display: "flex", padding: "20px", gap: "20px" }}>
      <div style={{ flex: 2 }}>
        <div style={{ position: "relative" }}>
          <video
            ref={localVideoRef} // 내(Host) 화면
            autoPlay
            playsInline
            muted
            style={{ 
              width: "100%", 
              height: "400px",
              borderRadius: "12px", 
              backgroundColor: "#000",
              objectFit: "cover"
            }}
            onLoadedMetadata={() => console.log("✅ 호스트 로컬 비디오 메타데이터 로드됨")}
            onCanPlay={() => console.log("✅ 호스트 로컬 비디오 재생 가능")}
            onError={(e) => console.error("❌ 호스트 로컬 비디오 에러:", e)}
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
            내 화면 (호스트)
          </div>
          <button onClick={freshCheck}
            style={{ position: "absolute", top: 10, left: 70, background: "green", color: "white", padding: "5px 10px", borderRadius: "8px", fontWeight: "bold", cursor: "pointer"}}>
            신선도 파악
          </button>
          <div style={{ position: "absolute", top: 50, left: 10, background: "white", color: "white", padding: "5px 10px", borderRadius: "8px", fontWeight: "bold" }}>
            {
              freshNess === 2 ? (
                <p className="text-blue-500">신선도 : 상</p>
              ) : freshNess === 1 ? (
                <p className="text-green-500">신선도 : 중</p>
              ) : freshNess === 0 ? (
                <p className="text-red-500">신선도 : 하</p>
              ) : freshNess === -1 ? (
                <p className="text-black">신선도 파악 불가</p>
              ) : <p></p>
            }
          </div>
          <div>

          </div>
          {freshCheckLoading ? <FreshCheckLoadingModal /> : <></>}
        </div>

        <div style={{ padding: "10px 0" }}>
          {loading ? (
            <p>라이브 정보 로딩 중...</p>
          ) : error ? (
            <p style={{ color: "red" }}>{error}</p>
          ) : liveData ? (
            <>
              <p>라이브 제목: {liveData.title}</p>
              {currentAuction && (
                <LiveAuctionCard
                  productName={currentAuction.product.name}
                  weight={Number(currentAuction.product.weight) * currentAuction.amount}
                  grade={currentAuction.product.grade}
                  origin={currentAuction.product.origin}
                  startPrice={currentAuction.startPrice}
                />
              )}
            </>
          ) : (
            <p>라이브 정보가 없습니다.</p>
          )}
        </div>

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
      </div>

      <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: "20px" }}>
        <BidList bids={bids} />

        <div>
          <h4 className="text-lg font-bold mb-2">경매 리스트</h4>
          {liveData && <AuctionList auctions={liveData.auctions} />}

          <div className="mt-4 flex gap-4">
            <button
              onClick={startAuction}
              className="flex-1 bg-green-500 hover:bg-green-600 text-white py-2 rounded-xl text-base font-semibold transition"
            >
              경매 시작
            </button>
            <button className="flex-1 bg-blue-500 hover:bg-blue-600 text-white py-2 rounded-xl text-base font-semibold transition">
              다음 경매
            </button>
          </div>
        </div>

        <div style={{ flex: 1 }}>
          <h3>참가자 화면</h3>
          <div style={{ position: "relative" }}>
            <video
              ref={remoteVideoRef}
              autoPlay
              playsInline
              style={{ 
                width: "300px", 
                height: "200px", 
                border: "2px solid blue",
                borderRadius: "8px"
              }}
              onLoadedMetadata={() => console.log("✅ 호스트 원격 비디오 메타데이터 로드됨")}
              onCanPlay={() => console.log("✅ 호스트 원격 비디오 재생 가능")}
              onPlay={() => console.log("🎬 호스트 원격 비디오 재생 시작됨")}
              onError={(e) => console.error("❌ 호스트 원격 비디오 오류:", e)}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default LiveHostView;