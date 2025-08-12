import { useEffect, useState } from 'react'
import axiosInstance from '../../../api/axiosInstance'
import LiveCard from '../../../components/Auction/LiveCard'
import SearchBar from '../../../components/Auction/SearchBar'
import dayjs from 'dayjs'

type AuctionStatus = 'scheduled' | 'active' | 'closed'

type AuctionInLive = {
  auctionId: number
  startPrice: number
  currentPrice: number
  likeCount: number
  startTime: string
  endTime: string
  status?: AuctionStatus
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

type LiveListItem = {
  id: number
  title: string
  startDate: string
  endDate: string
  liveStatus?: string  // 백엔드에서 받는 status 필드 추가
  seller: {
    sellerId: number
    nickname: string
  }
  auctions: AuctionInLive[]
}

type ApiResponse<T> = {
  success: boolean
  message: string
  data: {
    content: T[]
  }
}

function getStatusByTime(startTime: string, endTime: string): AuctionStatus {
  const now = dayjs()
  if (now.isBefore(dayjs(startTime))) return 'scheduled'
  if (now.isAfter(dayjs(endTime))) return 'closed'
  return 'active'
}

export default function LiveAuctionView() {
  const [liveList, setLiveList] = useState<LiveListItem[]>([])
  const [searchQuery, setSearchQuery] = useState<string>('')
  const [visibleCount, setVisibleCount] = useState(9)

  useEffect(() => {
    axiosInstance
      .get<ApiResponse<LiveListItem>>('/auction/live', {
        params: {
          page: 0,
          size: 30,
        },
      })
      .then((res) => {
        console.log(res)
        const normalized = res.data.data.content.map((live) => ({
          ...live,
          auctions: live.auctions.map((a) => ({
            ...a,
            status: getStatusByTime(a.startTime, a.endTime),
          })),
        }))
        setLiveList(normalized)
      })
      .catch((err) => {
        console.error('❌ 라이브 불러오기 실패:', err)
      })
  }, [])

  const searchLower = searchQuery.trim().toLowerCase()

  const filtered = liveList
    .map((live) => {
      const auctionsWithStatus = live.auctions.map((a) => ({
        ...a,
        status: getStatusByTime(a.startTime, a.endTime)
      }))
      return { ...live, auctions: auctionsWithStatus }
    })
    .filter((live) => {
      // ENDED 상태인 라이브는 제외
      if (live.liveStatus === 'ENDED') {
        return false
      }

      const isLiveActive = dayjs().isAfter(dayjs(live.startDate)) && dayjs().isBefore(dayjs(live.endDate))

      const matchesSearch =
        searchLower === '' ||
        (live.title ?? '').toLowerCase().includes(searchLower) ||
        (live.seller.nickname ?? '').toLowerCase().includes(searchLower) ||
        live.auctions.some((a) => (a.product.title ?? '').toLowerCase().includes(searchLower))

      return matchesSearch && isLiveActive
    })

  const visibleLives = filtered.slice(0, visibleCount)

  return (
    <div className="p-6 md:p-8 max-w-6xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-800 text-center">라이브 목록</h1>
      <p className="text-gray-800 text-center">진행 중인 라이브 방송을 확인해보세요!</p>

      <div className="mt-6">
        <SearchBar onSearch={setSearchQuery} />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 justify-center px-2 mt-10">
        {filtered.length === 0 ? (
          <p className="col-span-full text-center text-gray-400 mt-4">진행 중인 라이브가 없습니다.</p>
        ) : (
          visibleLives.map((live) => <LiveCard key={live.id} live={live} />)
        )}
      </div>

      {visibleCount < filtered.length && (
        <div className="flex justify-center mt-8">
          <button
            onClick={() => setVisibleCount((prev) => prev + 9)}
            className="px-6 py-2 bg-green-500 text-white rounded-full hover:bg-orange-600 transition"
          >
            더보기
          </button>
        </div>
      )}
    </div>
  )
}
