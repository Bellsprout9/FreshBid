// components/Live/BidList.tsx
import React from "react";

interface BidItem {
  userNickName: string;
  bidPrice: number;
  bidTime?: string; // ISO 8601 형식의 시간 문자열
}

interface BidListProps {
  bids: BidItem[];
}

// 상대적 시간 계산 함수
const getRelativeTime = (bidTime: string): string => {
  const now = new Date();
  const bidDate = new Date(bidTime);
  const diffInSeconds = Math.floor((now.getTime() - bidDate.getTime()) / 1000);

  if (diffInSeconds < 60) {
    return `${diffInSeconds}초 전`;
  } else if (diffInSeconds < 3600) {
    const minutes = Math.floor(diffInSeconds / 60);
    return `${minutes}분 전`;
  } else if (diffInSeconds < 86400) {
    const hours = Math.floor(diffInSeconds / 3600);
    return `${hours}시간 전`;
  } else {
    const days = Math.floor(diffInSeconds / 86400);
    return `${days}일 전`;
  }
};

const BidList: React.FC<BidListProps> = ({ bids }) => {
  return (
    <div style={{ backgroundColor: "#F8FAFC", padding: "15px", borderRadius: "12px" }}>
      <h3>입찰현황</h3>
      <div style={{ 
        maxHeight: "200px", 
        overflowY: "auto",
        border: "1px solid #e5e7eb",
        borderRadius: "8px",
        backgroundColor: "white"
      }}>
        <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
          {bids.map((bid, idx) => (
            <li key={idx} style={{ 
              display: "flex", 
              justifyContent: "space-between", 
              alignItems: "center",
              padding: "8px 12px",
              borderBottom: idx < bids.length - 1 ? "1px solid #e5e7eb" : "none"
            }}>
              <div style={{ display: "flex", flexDirection: "column" }}>
                <span style={{ fontWeight: "bold", fontSize: "14px" }}>{bid.userNickName}</span>
                {bid.bidTime && (
                  <span style={{ fontSize: "12px", color: "#6b7280" }}>
                    {getRelativeTime(bid.bidTime)}
                  </span>
                )}
              </div>
              <span style={{ color: "#22C55E", fontWeight: "bold", fontSize: "14px" }}>
                {bid.bidPrice.toLocaleString()}원
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default BidList;
