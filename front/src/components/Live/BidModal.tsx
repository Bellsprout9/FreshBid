import React, { useState } from "react";

interface BidModalProps {
  currentPrice: number; // 현재 가격
  productName: string;  // 예: 충주사과
  weight: number;       // 예: 5
  onClose: () => void;
  onSubmit: (amount: number) => void;
}

const BidModal: React.FC<BidModalProps> = ({
  currentPrice,
  productName,
  weight,
  onClose,
  onSubmit,
}) => {
  const [amount, setAmount] = useState("");

  const handleBid = () => {
    const bid = parseInt(amount);
    if (isNaN(bid) || bid <= 0) {
      alert("천원 단위의 유효한 숫자를 입력해주세요.");
      return;
    }
    onSubmit(bid * 1000); // 단위 변환
    onClose();
  };

  return (
    <div
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        width: "100vw",
        height: "100vh",
        backgroundColor: "rgba(0,0,0,0.4)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 1000,
      }}
    >
      <div
        style={{
          background: "white",
          padding: "24px",
          borderRadius: "12px",
          width: "320px",
          border: "1px solid black",
          position: "relative",
          textAlign: "center",
        }}
      >
        {/* 닫기 버튼 */}
        <button
          onClick={onClose}
          style={{
            position: "absolute",
            top: "12px",
            right: "12px",
            fontSize: "18px",
            fontWeight: "bold",
            background: "none",
            border: "none",
            cursor: "pointer",
          }}
        >
          X
        </button>

        <h2 style={{ fontSize: "18px", fontWeight: "bold", marginBottom: "4px" }}>
          수동입찰
        </h2>
        <p style={{ color: "#888", marginBottom: "8px" }}>
          {productName} {weight}KG
        </p>

        <p style={{ fontSize: "16px", fontWeight: "bold", marginBottom: "4px" }}>
          현재 가격: {currentPrice.toLocaleString()}원
        </p>
        <p style={{ fontSize: "12px", color: "#999", marginBottom: "16px" }}>
          천원 단위로 입력해주세요!
        </p>

        <div style={{ display: "flex", justifyContent: "center", alignItems: "center", marginBottom: "20px" }}>
          <span style={{ fontSize: "20px", marginRight: "8px" }}>+</span>
          <input
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="입찰가"
            style={{
              width: "100px",
              padding: "6px",
              textAlign: "center",
              fontSize: "16px",
              border: "1px solid #ccc",
              borderRadius: "6px",
            }}
          />
          <span style={{ fontSize: "16px", marginLeft: "8px" }}>천 원</span>
        </div>

        <button
          onClick={handleBid}
          style={{
            backgroundColor: "#7DD87D",
            color: "white",
            padding: "10px 24px",
            borderRadius: "8px",
            fontSize: "16px",
            fontWeight: "bold",
            border: "none",
            cursor: "pointer",
          }}
        >
          입찰 하기
        </button>
      </div>
    </div>
  );
};

export default BidModal;
