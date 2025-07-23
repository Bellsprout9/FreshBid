import React from "react";

interface ProductCardProps {
  imageUrl: string;
  name: string;
  description: string;
  auctionDate: string;
  category: string;
  badges?: string[]; // 예: ['AI 분석 지원', '무료 배송']
}

const ProductCard: React.FC<ProductCardProps> = ({
  imageUrl,
  name,
  description,
  auctionDate,
  category,
  badges = [],
}) => {
  return (
    <div style={{ display: "flex", gap: "1rem", alignItems: "flex-start" }}>
      <img
        src={imageUrl}
        onError={(e) => {
            e.currentTarget.src = '/default.jpg';
        }}
        alt={name}
        style={{ width: "160px", height: "160px", objectFit: "cover", borderRadius: "8px" }}
      />
      <div>
        <h3 style={{ fontSize: "20px", fontWeight: "bold", margin: 0 }}>{name}</h3>
        <div style={{ margin: "4px 0", color: "#e53935", fontWeight: 600 }}>
          경매 일시 <span style={{ color: "#444", fontWeight: "normal" }}>{auctionDate}</span>
        </div>
        <p style={{ margin: "8px 0" }}>{description}</p>
        <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
          {/* 고정 뱃지 */}
          <span style={badgeStyle("#4caf50")}>AI 분석 지원</span>
          {/* 카테고리 뱃지 */}
          <span style={badgeStyle("#fb8c00")}>{category}</span>
          {/* 기타 뱃지 */}
          {badges.includes("무료 배송") && (
            <span style={badgeStyle("#eeeeee", "#444")}>무료 배송</span>
          )}
        </div>
      </div>
    </div>
  );
};

const badgeStyle = (bg: string, color: string = "#fff") => ({
  backgroundColor: bg,
  color,
  padding: "4px 8px",
  fontSize: "12px",
  borderRadius: "12px",
  fontWeight: 500,
});

export default ProductCard;
