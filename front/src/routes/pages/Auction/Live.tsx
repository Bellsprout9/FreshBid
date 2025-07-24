import { useEffect, useState } from "react"
import AuctionCard from "../../../components/AuctionCard"
import SearchBar from "../../../components/SearchBar"

// Auction 타입 정의
type Auction = {
  auctionId: number
  title: string
  startingPrice: number
  currentPrice: number
  likeCount: number
  endTime: string
  auctionDate: string
  deliveryDate: string
  category: string
  imageUrl: string
  farmName: string
  farmId: number
  status: "scheduled" | "active" | "closed"
}

export default function Live() {
  const [auctions, setAuctions] = useState<Auction[]>([])
  const [searchQuery, setSearchQuery] = useState("")
  const [visibleCount, setVisibleCount] = useState(9)

  useEffect(() => {
    fetch("/data/auctions.json")
      .then((res) => res.json())
      .then((data: Auction[]) => setAuctions(data))
      .catch((err) => console.error("불러오기 실패:", err))
  }, [])

  const now = new Date()

  const filteredAuctions = auctions.filter((auction) => {
    const isActive = auction.status === "active" && new Date(auction.auctionDate) <= now
    const matchesSearch = auction.title.includes(searchQuery) || auction.category.includes(searchQuery)
    return isActive && matchesSearch
  })

  const visibleAuctions = filteredAuctions.slice(0, visibleCount)
  const hasMore = visibleCount < filteredAuctions.length

  useEffect(() => {
    setVisibleCount(9) // 검색어 바뀌면 초기화
  }, [searchQuery])

  return (
    <div className="p-6 md:p-8 max-w-6xl mx-auto">
      {/* 제목 및 설명 */}
      <h1 className="text-2xl font-bold text-gray-800 text-center">실시간 경매</h1>
      <p className="text-gray-800 text-center">진행중인 경매를 확인해보세요!</p>

      {/* 검색바 */}
      <div className="mt-6">
        <SearchBar onSearch={setSearchQuery} />
      </div>

      {/* 경매 리스트 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 justify-center px-2 mt-10">
        {visibleAuctions.length > 0 ? (
          visibleAuctions.map((auction) => (
            <AuctionCard key={auction.auctionId} {...auction} />
          ))
        ) : (
          <p className="col-span-full text-center text-gray-400 mt-4">
            검색 결과가 없습니다.
          </p>
        )}
      </div>

      {/* 더보기 버튼 */}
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