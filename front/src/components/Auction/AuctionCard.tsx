import React from "react"

interface ProductCardProps {
  imageUrl: string
  name: string
  description: string
  auctionDate: string
  category: string
  badges?: string[]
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
    <div style={containerStyle}>
      <div style={imageWrapperStyle}>
        <img
          src={imageUrl}
          onError={(e) => {
            e.currentTarget.src = '/default.jpg'
          }}
          alt={name}
          style={imageStyle}
        />
      </div>
      <div style={contentStyle}>
        <h3 style={nameStyle}>{name}</h3>
        <div style={dateStyle}>
          경매 일시 <span style={dateValueStyle}>{auctionDate}</span>
        </div>
        <p style={descStyle}>{description}</p>
        <div style={badgeContainerStyle}>
          <span style={badgeStyle("#4caf50")}>AI 분석 지원</span>
          <span style={badgeStyle("#fb8c00")}>{category}</span>
          {badges.includes("무료 배송") && (
            <span style={badgeStyle("#eeeeee", "#444")}>무료 배송</span>
          )}
        </div>
      </div>
    </div>
  )
}

const containerStyle: React.CSSProperties = {
  display: "flex",
  flexDirection: "row",
  border: "1px solid #e0e0e0",
  borderRadius: "12px",
  overflow: "hidden",
  boxShadow: "0 1px 4px rgba(0, 0, 0, 0.08)",
  backgroundColor: "#fff",
  height: "auto",
  gap: "1rem",
}

const imageWrapperStyle: React.CSSProperties = {
  width: "160px",
  height: "160px",
  overflow: "hidden",
  flexShrink: 0,
  borderRadius: "8px",
  margin: "1rem",
}

const imageStyle: React.CSSProperties = {
  width: "100%",
  height: "100%",
  objectFit: "cover",
  borderRadius: "8px",
}

const contentStyle: React.CSSProperties = {
  padding: "1rem 1rem 1rem 0",
  display: "flex",
  flexDirection: "column",
  gap: "0.5rem",
  flexGrow: 1,
}

const nameStyle: React.CSSProperties = {
  fontSize: "18px",
  fontWeight: "bold",
  margin: 0,
  color: "#212121",
}

const dateStyle: React.CSSProperties = {
  fontSize: "14px",
  color: "#e53935",
  fontWeight: 600,
}

const dateValueStyle: React.CSSProperties = {
  color: "#444",
  fontWeight: "normal",
}

const descStyle: React.CSSProperties = {
  fontSize: "14px",
  color: "#555",
  lineHeight: "1.4",
}

const badgeContainerStyle: React.CSSProperties = {
  display: "flex",
  gap: "0.5rem",
  flexWrap: "wrap",
  marginTop: "0.5rem",
}

const badgeStyle = (bg: string, color: string = "#fff") => ({
  backgroundColor: bg,
  color,
  padding: "4px 8px",
  fontSize: "12px",
  borderRadius: "12px",
  fontWeight: 500,
})

export default ProductCard
