import { useLocation, useParams } from "react-router-dom"
import { useState, useEffect } from "react"

import AuctionCard from "../../../components/Auction/AuctionCard"
import Review from "../../../components/seller/Review"
import Inquiry from "../../../components/seller/Inquiry"

const TABS = ["경매", "농장 리뷰 (54)", "문의"] as const
type TabType = (typeof TABS)[number]

const SellerDetail = () => {
  const location = useLocation()
  const { id } = useParams()
  const { farmName, tab, newInquiry } = location.state || {}

  const [activeTab, setActiveTab] = useState<TabType>(tab || "경매")
  const [visibleCount, setVisibleCount] = useState(4)

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  useEffect(() => {
    if (tab) {
      setActiveTab(tab)
    }
  }, [tab])

  const auctionData = [
    {
      auctionId: 101,
      title: "유기농 사과 5kg",
      startingPrice: 20000,
      currentPrice: 24500,
      likeCount: 13,
      endTime: "2025-07-30T15:00:00",
      auctionDate: "2025-07-28T13:00:00",
      deliveryDate: "2025-07-31",
      category: "과일",
      imageUrl: "/apple.jpg",
      farmName: farmName || "알 수 없는 농장",
      farmId: parseInt(id || "1"),
      status: "active" as const,
    },
    {
      auctionId: 102,
      title: "햇감자 10kg",
      startingPrice: 15000,
      currentPrice: 19800,
      likeCount: 8,
      endTime: "2025-07-29T20:00:00",
      auctionDate: "2025-07-28T12:00:00",
      deliveryDate: "2025-07-30",
      category: "채소",
      imageUrl: "/potato.jpg",
      farmName: farmName || "알 수 없는 농장",
      farmId: parseInt(id || "1"),
      status: "active" as const,
    },
  ]

  return (
    <div className="max-w-4xl mx-auto px-4 py-6">
      {/* 농장 상단 이미지 */}
      <div className="w-full h-40 bg-gray-100 overflow-hidden rounded-lg mb-6">
        <img src="/default.jpg" alt="농장 배너" className="w-full h-full object-cover" />
      </div>

      {/* 농장 프로필 */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-4">
          <img src="/farmer-profile.png" alt="농장주" className="w-16 h-16 rounded-full object-cover" />
          <div>
            <h2 className="text-xl font-bold text-gray-800">{farmName || "이름 없는 농장"}</h2>
            <p className="text-sm text-gray-500">집에 가고 싶어요</p>
          </div>
        </div>

        <div className="flex items-center space-x-4">
          <div className="text-yellow-500 text-lg font-semibold">★ 4.5</div>
          <div className="text-red-500 text-lg">♥ 20</div>
        </div>
      </div>

      {/* 탭 바 */}
      <div className="border-b mb-6 flex justify-center">
        <ul className="flex space-x-6 text-gray-600 font-medium">
          {TABS.map((tabItem) => (
            <li
              key={tabItem}
              onClick={() => setActiveTab(tabItem)}
              className={`pb-2 cursor-pointer ${
                activeTab === tabItem ? "border-b-2 border-green-500 text-green-500" : "hover:text-green-500"
              }`}
            >
              {tabItem}
            </li>
          ))}
        </ul>
      </div>

      {/* 탭 내용 */}
      <div className="min-h-32 text-gray-800 text-sm">
        {activeTab === "경매" && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6">
              {auctionData.slice(0, visibleCount).map((auction) => (
                <AuctionCard
                  key={auction.auctionId}
                  imageUrl={auction.imageUrl}
                  name={auction.title}
                  description={`${auction.startingPrice.toLocaleString()}원부터 시작`}
                  auctionDate={auction.auctionDate}
                  category={auction.category}
                  badges={["무료 배송"]}
                />
              ))}
            </div>

            {visibleCount < auctionData.length && (
              <div className="flex justify-center mt-6">
                <button
                  onClick={() => setVisibleCount((prev) => prev + 4)}
                  className="px-6 py-2 bg-green-500 text-white rounded-full hover:bg-green-600 transition"
                >
                  더보기
                </button>
              </div>
            )}
          </>
        )}

        {activeTab === "농장 리뷰 (54)" && (
          <div className="text-center text-gray-400 mt-10">
            <Review />
          </div>
        )}

        {activeTab === "문의" && <Inquiry newInquiry={newInquiry} />}
      </div>
    </div>
  )
}

export default SellerDetail
