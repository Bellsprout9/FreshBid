import { useEffect, useState, useMemo } from "react"
import LiveCard from "../../../components/Auction/LiveCard"
import SearchBar from "../../../components/Auction/SearchBar"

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

type LiveListItem = {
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

type Page<T> = {
  content: T[]
}

type ApiResponse<T> = {
  success: boolean
  message: string
  data: T
}

export default function LiveListView() {
  const [lives, setLives] = useState<LiveListItem[]>([])
  const [searchQuery, setSearchQuery] = useState("")
  const [visibleCount, setVisibleCount] = useState(9)

  useEffect(() => {
    fetch("/data/liveListMock.json")
      .then((res) => res.json())
      .then((res: ApiResponse<Page<LiveListItem>>) => {
        setLives(res.data.content)
      })
      .catch((err) => console.error("불러오기 실패:", err))
  }, [])

  const filteredLives = useMemo(() => {
    return lives.filter((live) => {
      // ✅ auction 중 하나라도 active 상태인지 확인
      const isLiveActive = live.auctions.some((a) => a.status === "active")
      if (!isLiveActive) return false

      if (!searchQuery) return true

      const inTitle = live.title.includes(searchQuery)
      const inSeller = live.seller.nickname.includes(searchQuery)
      const inAuctions = live.auctions.some((a) =>
        a.product.title.includes(searchQuery)
      )

      return inTitle || inSeller || inAuctions
    })
  }, [lives, searchQuery])

  const visibleLives = filteredLives.slice(0, visibleCount)
  const hasMore = visibleCount < filteredLives.length

  useEffect(() => {
    setVisibleCount(9)
  }, [searchQuery])

  return (
    <div className="p-6 md:p-8 max-w-6xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-800 text-center">라이브 목록</h1>
      <p className="text-gray-800 text-center">라이브 방송을 확인해보세요!</p>

      <div className="mt-6">
        <SearchBar onSearch={setSearchQuery} />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 justify-center px-2 mt-10">
        {visibleLives.length > 0 ? (
          visibleLives.map((live) => (
            <LiveCard key={live.id} live={live} />
          ))
        ) : (
          <p className="col-span-full text-center text-gray-400 mt-4">
            검색 결과가 없습니다.
          </p>
        )}
      </div>

      {hasMore && (
        <div className="flex justify-center mt-8">
          <button
            onClick={() => setVisibleCount((prev) => prev + 9)}
            className="px-6 py-2 bg-orange-500 text-white rounded-full hover:bg-orange-600 transition"
          >
            더보기
          </button>
        </div>
      )}
    </div>
  )
}
