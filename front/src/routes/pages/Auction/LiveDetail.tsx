import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import axiosInstance from '../../../api/axiosInstance'
import AuctionCard from '../../../components/Auction/AuctionCard'
import CountDownButton from '../../../components/Auction/CountDownButton'
import dayjs from 'dayjs'

interface Product {
  name: string
  origin: string
  weight: number
  description: string
  grade: string
  imageUrl?: string
}

interface Auction {
  id: number
  startTime: string
  product: Product
}

interface LiveDetailData {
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

interface ApiResponse<T> {
  success: boolean
  message: string
  data: T
}

export default function LiveDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [live, setLive] = useState<LiveDetailData | null>(null)

  useEffect(() => {
    axiosInstance
      .get<ApiResponse<LiveDetailData>>(`/auction/live/${id}`)
      .then((res) => setLive(res.data.data))
      .catch((err) => console.error('❌ 라이브 상세 조회 실패:', err))
  }, [id])

  if (!live) return <p className="text-center text-gray-400">로딩 중...</p>

  const now = dayjs()
  const start = dayjs(live.startDate)
  const end = dayjs(live.endDate)

  const liveStatus = now.isBefore(start)
    ? 'scheduled'
    : now.isAfter(end)
    ? 'closed'
    : 'active'

  const statusLabel = {
    scheduled: '예정',
    active: '진행중',
    closed: '완료'
  }[liveStatus]

  const statusColor = {
    scheduled: 'bg-gray-400',
    active: 'bg-red-500',
    closed: 'bg-green-500'
  }[liveStatus]

  const handleSellerClick = () => {
    navigate(`/seller/detail/${live.seller.sellerId}`, {
      state: {
        farmName: live.seller.nickname,
        farmId: live.seller.sellerId
      }
    })
  }

  const handleEnterLive = () => {
    if (liveStatus === 'active') {
      // 🔐 하드코딩된 사용자 ID
      const userId = 301
      const type = userId === live.seller.sellerId ? 'host' : 'participant'

      navigate(`/webrtc/${live.id}?type=${type}`)
    }
  }

  return (
    <div className="p-6 md:p-8 max-w-6xl mx-auto">
      {/* 상단 라이브 정보 카드 */}
      <div className="bg-white rounded-xl shadow-sm p-6 mb-6 border">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <button
                onClick={handleSellerClick}
                className="px-2 py-1 text-xs font-medium bg-green-100 text-gray-800 rounded-full hover:bg-green-500 hover:text-white transition"
              >
                {live.seller.nickname}
              </button>
              <span className={`px-2 py-1 text-xs font-medium text-white rounded-full ${statusColor}`}>
                {statusLabel}
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-gray-900">{live.title}</h1>
            <div className="text-sm text-gray-600 mt-1">
              시작: {start.format('YYYY.MM.DD HH:mm')} <br />
              종료: {end.format('YYYY.MM.DD HH:mm')}
            </div>
          </div>

          {/* 카운트다운 버튼 */}
          <div
            onClick={handleEnterLive}
            className={`mt-4 sm:mt-0 ${liveStatus !== 'active' ? 'cursor-not-allowed opacity-60' : ''}`}
          >
            <CountDownButton
              auctionDate={live.startDate}
              status={liveStatus}
              auctionId={live.id}
              sellerId={live.seller.sellerId}
            />
          </div>
        </div>
      </div>

      {/* 경매 목록 제목과 구분선 */}
      <div className="mb-4">
        <h2 className="text-lg font-semibold text-gray-800">경매 목록</h2>
        <hr className="mt-2 border-gray-300" />
      </div>

      {/* 경매 목록 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
        {live.auctions.map((auction) => (
          <AuctionCard
            key={auction.id}
            imageUrl={auction.product.imageUrl ?? '/default.jpg'}
            name={auction.product.name}
            description={auction.product.description}
            auctionDate={dayjs(auction.startTime).format('YYYY.MM.DD HH:mm')}
            category={auction.product.origin}
            badges={['무료 배송']}
          />
        ))}
      </div>
    </div>
  )
}
