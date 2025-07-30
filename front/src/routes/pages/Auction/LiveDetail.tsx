import { useParams, useNavigate } from "react-router-dom"
import { useEffect, useState } from "react"
import AuctionCard from "../../../components/Auction/AuctionCard"
import CountDownButton from "../../../components/Auction/CountDownButton"
import dayjs from "dayjs"

type AuctionStatus = "scheduled" | "active" | "closed"

type Auction = {
  auctionId: number
  startPrice: number
  currentPrice: number
  likeCount: number
  startTime: string
  endTime: string
  status: AuctionStatus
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

type Live = {
  id: number
  title: string
  startDate: string
  endDate: string
  seller: {
    sellerId: number
    nickname: string
  }
  auctions: Auction[]
}

// ✅ 하드코딩된 라이브 데이터 (auctionId로 수정)
const dummyLives: Live[] = [
  {
    id: 1,
    title: "신선한 농산물 라이브 경매",
    startDate: "2025-12-01T10:00:00",
    endDate: "2025-12-01T12:00:00",
    seller: { sellerId: 301, nickname: "박봉팔" },
    auctions: [
      {
        auctionId: 100,
        startPrice: 20000,
        currentPrice: 27500,
        likeCount: 12,
        startTime: "2025-12-01T10:00:00",
        endTime: "2025-12-01T10:10:00",
        status: "scheduled",
        product: {
          title: "완숙 토마토 5kg",
          imageUrl: "/images/auction-tomato.jpg",
          category: "채소",
          deliveryDate: "2025-12-03"
        },
        farm: { id: 301, name: "박봉팔 농장" }
      }
    ]
  },
  {
    id: 2,
    title: "달콤한 과일 모음 라이브",
    startDate: "2025-12-02T14:00:00",
    endDate: "2025-12-02T16:00:00",
    seller: { sellerId: 302, nickname: "이사과" },
    auctions: [
      {
        auctionId: 101,
        startPrice: 15000,
        currentPrice: 18000,
        likeCount: 8,
        startTime: "2025-12-02T14:10:00",
        endTime: "2025-12-02T14:20:00",
        status: "active",
        product: {
          title: "청송 사과 3kg",
          imageUrl: "/images/product-apple.jpg",
          category: "과일",
          deliveryDate: "2025-12-04"
        },
        farm: { id: 302, name: "이사과 농장" }
      }
    ]
  },
  {
    id: 3,
    title: "겨울철 김장 재료 라이브",
    startDate: "2025-12-03T09:00:00",
    endDate: "2025-12-03T11:00:00",
    seller: { sellerId: 303, nickname: "김치왕" },
    auctions: [
      {
        auctionId: 102,
        startPrice: 10000,
        currentPrice: 10000,
        likeCount: 3,
        startTime: "2025-12-03T09:30:00",
        endTime: "2025-12-03T09:40:00",
        status: "closed",
        product: {
          title: "절임 배추 10kg",
          imageUrl: "/images/product-cabbage.jpg",
          category: "채소",
          deliveryDate: "2025-12-05"
        },
        farm: { id: 303, name: "김치왕 농장" }
      }
    ]
  },
  {
    id: 4,
    title: "제철 과일 경매",
    startDate: "2025-12-04T13:00:00",
    endDate: "2025-12-04T15:00:00",
    seller: { sellerId: 304, nickname: "배사랑" },
    auctions: [
      {
        auctionId: 103,
        startPrice: 22000,
        currentPrice: 22000,
        likeCount: 5,
        startTime: "2025-12-04T13:15:00",
        endTime: "2025-12-04T13:25:00",
        status: "scheduled",
        product: {
          title: "신고 배 4kg",
          imageUrl: "/images/product-pear.jpg",
          category: "과일",
          deliveryDate: "2025-12-06"
        },
        farm: { id: 304, name: "배사랑 농장" }
      }
    ]
  }
]

export default function LiveDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [live, setLive] = useState<Live | null>(null)

  useEffect(() => {
    window.scrollTo(0, 0)
    const found = dummyLives.find((l) => l.id === Number(id))
    setLive(found || null)
  }, [id])

  const handleSellerClick = (e: React.MouseEvent<HTMLSpanElement>) => {
    e.stopPropagation()
    if (live) {
      navigate(`/seller/detail/${live.seller.sellerId}`, {
        state: {
          farmName: live.seller.nickname
        }
      })
    }
  }

  if (!live) {
    return (
      <div className="p-8 text-center text-gray-500">
        해당 라이브 정보를 찾을 수 없습니다.
      </div>
    )
  }

  const firstAuction = live.auctions[0]
  const liveStatus = firstAuction?.status ?? "scheduled"
  const statusLabel = {
    scheduled: "예정",
    active: "진행중",
    closed: "완료"
  }[liveStatus]
  const statusColor = {
    scheduled: "bg-gray-400",
    active: "bg-green-500",
    closed: "bg-red-500"
  }[liveStatus]

  return (
    <div className="p-6 md:p-8 max-w-6xl mx-auto">
      {/* 상단 라이브 정보 */}
      <div className="bg-white rounded-lg shadow-md p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <button
              onClick={handleSellerClick}
              className="text-sm font-semibold text-white bg-green-600 px-3 py-1 rounded-full hover:bg-green-700"
            >
              {live.seller.nickname}
            </button>
            <span className={`text-sm font-medium text-white px-3 py-1 rounded-full ${statusColor}`}>
              {statusLabel}
            </span>
          </div>

          <span className="text-xs text-gray-500">
            {dayjs(live.startDate).format("YYYY.MM.DD HH:mm")} ~ {dayjs(live.endDate).format("HH:mm")}
          </span>
        </div>

        <div className="flex justify-between items-center">
          <h2 className="text-xl font-bold text-gray-900">{live.title}</h2>

          <CountDownButton
            auctionDate={live.startDate}
            status={liveStatus}
            auctionId={live.id}
          />
        </div>

        <p className="text-sm text-gray-600 leading-relaxed whitespace-pre-line">
          👨‍🌾 {live.seller.nickname} 농장 라이브 경매에 오신 것을 환영합니다!
          {"\n"}아래는 라이브에서 진행될 상품 경매 목록입니다.
        </p>
      </div>

      {/* 경매 카드 리스트 */}
      <div className="mt-10 space-y-6">
        <h3 className="text-md font-bold border-b pb-2">경매 목록</h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6">
          {live.auctions.map((auction) => (
            <AuctionCard
              key={auction.auctionId}
              auctionDate={auction.startTime}
              imageUrl={auction.product.imageUrl}
              name={auction.product.title}
              description={`${auction.product.category} 상품 경매입니다.`}
              category={auction.product.category}
              badges={["AI 분석 지원", auction.product.category, "무료 배송"]}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
