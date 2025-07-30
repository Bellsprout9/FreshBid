import { useNavigate } from "react-router-dom"
import dayjs from "dayjs"
import CountDownButton from "./CountDownButton"

type AuctionInLive = {
  auctionId: number
  startPrice: number
  currentPrice: number
  likeCount: number
  startTime: string
  endTime: string
  status: "scheduled" | "active" | "closed"
  product: {
    title: string
    imageUrl: string
    category: string
    deliveryDate: string
  }
  farm: {
    id: number
    name: string
  }
}

type LiveProps = {
  live: {
    id: number
    title: string
    startDate: string
    endDate: string
    seller: {
      sellerId: number
      nickname: string
    }
    auctions: AuctionInLive[]
  }
}

export default function LiveCard({ live }: LiveProps) {
  const navigate = useNavigate()
  const thumb = live.auctions?.[0]?.product.imageUrl ?? "/default.jpg"
  const auctionCount = live.auctions?.length ?? 0
  const firstAuction = live.auctions?.[0]

  const handleSellerClick = (e: React.MouseEvent<HTMLSpanElement>) => {
    e.stopPropagation()
    navigate(`/seller/detail/${live.seller.sellerId}`, {
      state: {
        farmName: live.seller.nickname,
        farmId: live.seller.sellerId
      }
    })
  }

  const handleCardClick = () => {
    navigate(`/live/detail/${live.id}`)
  }

  const handleCountDownClick = (e: React.MouseEvent) => {
    e.stopPropagation()
    navigate(`/live/${live.id}`, {
      state: { liveId: live.id }
    })
  }

  const liveStatus = firstAuction?.status ?? "scheduled"
  const statusLabel = {
    scheduled: "예정",
    active: "진행중",
    closed: "완료"
  }[liveStatus]

  const statusColor = {
    scheduled: "bg-gray-400",
    active: "bg-red-500",
    closed: "bg-green-500"
  }[liveStatus]

  return (
    <div
      className="bg-white rounded-xl shadow-sm hover:shadow-md transition-shadow overflow-hidden w-full max-w-xs mx-auto cursor-pointer"
      onClick={handleCardClick}
    >
      {/* 이미지 */}
      <div className="w-full h-40 bg-gray-100">
        <img
          src={thumb}
          onError={(e) => {
            e.currentTarget.src = "/default.jpg"
          }}
          alt={live.title}
          className="w-full h-full object-cover object-top"
        />
      </div>

      {/* 본문 */}
      <div className="p-4 space-y-2">
        {/* 판매자 + 상태 + 경매 개수 */}
        <div className="flex justify-between items-center">
          <div className="flex items-center space-x-2">
            <span
              onClick={handleSellerClick}
              className="px-2 py-0.5 text-xs font-medium bg-green-100 text-gray-800 rounded-full hover:bg-green-500 hover:text-white cursor-pointer transition"
            >
              {live.seller.nickname}
            </span>
            <span className={`px-2 py-0.5 text-xs font-medium text-white rounded-full ${statusColor}`}>
              {statusLabel}
            </span>
          </div>
          <span className="text-xs text-gray-400">경매 {auctionCount}개</span>
        </div>

        {/* 제목 */}
        <h3 className="font-semibold text-sm text-gray-900 line-clamp-1">{live.title}</h3>

        {/* 날짜 정보 */}
        <div className="text-xs text-gray-600 space-y-0.5">
          <div className="flex justify-between">
            <span>시작</span>
            <span className="text-gray-900 font-medium">
              {dayjs(live.startDate).format("YYYY.MM.DD HH:mm")}
            </span>
          </div>
          <div className="flex justify-between">
            <span>종료</span>
            <span className="text-gray-900 font-medium">
              {dayjs(live.endDate).format("YYYY.MM.DD HH:mm")}
            </span>
          </div>
        </div>

        {/* 카운트다운 버튼 */}
        {firstAuction && (
          <div
            onClick={firstAuction.status === "active" ? handleCountDownClick : undefined}
            className={firstAuction.status !== "active" ? "cursor-not-allowed opacity-60" : ""}
          >
            <CountDownButton
              auctionDate={firstAuction.startTime}
              status={firstAuction.status}
              auctionId={firstAuction.auctionId}
            />
          </div>
        )}
      </div>
    </div>
  )
}
