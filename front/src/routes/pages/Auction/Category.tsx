import { useEffect, useState } from "react"
import AuctionCard from "../../../components/AuctionCard"
import SearchBar from "../../../components/SearchBar"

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

const categories = ["전체", "채소", "과일"]
const statusOrder = { active: 0, scheduled: 1, closed: 2 }

export default function Category() {
  const [auctions, setAuctions] = useState<Auction[]>([])
  const [selectedCategory, setSelectedCategory] = useState("전체")
  const [searchQuery, setSearchQuery] = useState("")
  const [visibleCount, setVisibleCount] = useState(9)

  useEffect(() => {
    fetch("/data/auctions.json")
      .then((res) => res.json())
      .then((data: Auction[]) => setAuctions(data))
      .catch((err) => console.error("불러오기 실패:", err))
  }, [])

  // 필터 + 정렬
  const filteredAuctions = auctions
    .filter((auction) => {
      const matchesCategory =
        selectedCategory === "전체" || auction.category === selectedCategory
      const matchesSearch =
        auction.title.includes(searchQuery) || auction.category.includes(searchQuery)
      return matchesCategory && matchesSearch
    })
    .sort((a, b) => statusOrder[a.status] - statusOrder[b.status])

  const visibleAuctions = filteredAuctions.slice(0, visibleCount)
  const hasMore = visibleCount < filteredAuctions.length

  // 카테고리나 검색이 바뀌면 보여지는 개수 초기화
  useEffect(() => {
    setVisibleCount(9)
  }, [selectedCategory, searchQuery])

  return (
    <div className="p-6 md:p-8 max-w-6xl mx-auto">
      <div className="mt-6">
        <SearchBar onSearch={setSearchQuery} />
      </div>

      <div className="mt-6 rounded-xl overflow-hidden shadow-sm">
        <img src="/banner.png" alt="배너" className="w-full h-auto object-cover" />
      </div>

      <div className="flex flex-wrap gap-4 mt-8 border-b justify-center">
        {categories.map((cat) => (
          <button
            key={cat}
            className={`pb-2 px-4 h-8 flex items-center justify-center
              border-b-2 text-sm font-semibold ${
                selectedCategory === cat
                  ? "border-orange-500 text-orange-500"
                  : "border-transparent text-gray-500 hover:text-orange-400"
              }`}
            onClick={() => setSelectedCategory(cat)}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 mt-6">
        {visibleAuctions.length > 0 ? (
          visibleAuctions.map((auction) => (
            <AuctionCard key={auction.auctionId} {...auction} />
          ))
        ) : (
          <p className="col-span-full text-center text-gray-400 mt-4">
            해당 카테고리의 검색 결과가 없습니다.
          </p>
        )}
      </div>

      {/* 더보기 버튼 */}
      {hasMore && (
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
