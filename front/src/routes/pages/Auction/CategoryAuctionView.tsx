import { useEffect, useMemo, useState } from "react"
import LiveCard from "../../../components/Auction/LiveCard"
import SearchBar from "../../../components/Auction/SearchBar"

type Auction = {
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
  auctions: Auction[]
}

type Page<T> = { content: T[] }
type ApiResponse<T> = { success: boolean; message: string; data: T }

const categories = ["전체", "채소", "과일", "곡류"]

export default function CategoryLiveView() {
  const [lives, setLives] = useState<LiveListItem[]>([])
  const [selectedCategory, setSelectedCategory] = useState("전체")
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
    const statusPriority = { active: 0, scheduled: 1, closed: 2 }

    return lives
      .filter((live) => {
        const matchesSearch =
          live.title.includes(searchQuery) ||
          live.seller.nickname.includes(searchQuery) ||
          live.auctions.some(
            (a) =>
              a.product.title.includes(searchQuery) ||
              a.product.category.includes(searchQuery)
          )

        const matchesCategory =
          selectedCategory === "전체" ||
          live.auctions.some((a) => a.product.category === selectedCategory)

        return matchesSearch && matchesCategory
      })
      .sort((a, b) => {
        const statusA = a.auctions[0]?.status ?? "scheduled"
        const statusB = b.auctions[0]?.status ?? "scheduled"
        return statusPriority[statusA] - statusPriority[statusB]
      })
  }, [lives, selectedCategory, searchQuery])

  const visibleLives = filteredLives.slice(0, visibleCount)
  const hasMore = visibleCount < filteredLives.length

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
        {visibleLives.length > 0 ? (
          visibleLives.map((live) => (
            <LiveCard key={live.id} live={live} />
          ))
        ) : (
          <p className="col-span-full text-center text-gray-400 mt-4">
            해당 카테고리의 검색 결과가 없습니다.
          </p>
        )}
      </div>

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
