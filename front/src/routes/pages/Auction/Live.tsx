import { useEffect, useState } from "react"
import AuctionCard from "../../../components/AuctionCard"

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

  useEffect(() => {
    fetch("/data/auctions.json")
      .then((res) => res.json())
      .then((data: Auction[]) => setAuctions(data))
      .catch((err) => console.error("불러오기 실패:", err))
  }, [])

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold text-gray-800 text-center">실시간 경매 조회 화면</h1>
      <p className="text-gray-600 mt-2 text-center">실시간으로 진행되는 경매 리스트를 조회할 수 있어야 합니다.</p>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2 justify-center px-2 mt-10">
        {auctions.map((auction) => (
          <AuctionCard key={auction.auctionId} {...auction} />
        ))}
      </div>
    </div>
  )
}
