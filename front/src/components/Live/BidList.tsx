// components/Live/BidList.tsx
import React from "react";

interface BidItem {
  userNickName: string;
  bidPrice: number;
}

interface BidListProps {
  bids: BidItem[];
}

const BidList: React.FC<BidListProps> = ({ bids }) => {
  return (
    <div style={{ backgroundColor: "#F8FAFC", padding: "15px", borderRadius: "12px" }}>
      <h3>입찰현황</h3>
      <ul style={{ listStyle: "none", padding: 0 }}>
        {bids.map((bid, idx) => (
          <li key={idx} style={{ display: "flex", justifyContent: "space-between" }}>
            <span>{bid.userNickName}</span>
            <span style={{ color: "#22C55E" }}>{bid.bidPrice.toLocaleString()}원</span>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default BidList;
