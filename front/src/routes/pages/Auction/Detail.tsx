import { useParams, useLocation, useNavigate } from "react-router-dom"
import { useEffect, useState } from "react"
import ProductCard from "../../../components/ProductCard"
import CountDownButton from "../../../components/CountDownButton"

type AuctionStatus = "scheduled" | "active" | "closed"

type Auction = {
  auctionId: number
  imageUrl: string
  farmName: string
  title: string
  description: string
  auctionDate: string
  deliveryDate: string
  likeCount: number
  status: AuctionStatus
}

type Product = {
  id: number
  imageUrl: string
  name: string
  description: string
  category: string
  badges: string[]
}

export default function AuctionDetail() {

  const navigate = useNavigate()

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  const { id } = useParams<{ id: string }>()
  const location = useLocation()
  const auction = location.state as Auction

  const [products, setProducts] = useState<Product[]>([])

  useEffect(() => {
    fetch("/data/products.json")
      .then((res) => res.json())
      .then((data: Product[]) => {
        const updated = data.map((item) => ({
          ...item,
          auctionDate: auction?.auctionDate || "",
        }))
        setProducts(updated)
      })
      .catch((err) => console.error("상품 불러오기 실패:", err))
  }, [auction?.auctionDate])

  const handleSellerClick = (e: React.MouseEvent<HTMLSpanElement>) => {
    e.stopPropagation();

    // auction 객체에서 값 추출
    if (auction) {
      navigate(`/seller/detail/${auction.auctionId}`, {
        state: {
          farmName: auction.farmName,
        },
      });
    }
  };

  return (
    <div className="p-6 md:p-8 max-w-6xl mx-auto">
      {/* 상단 영역 */}
      <div className="flex flex-col md:flex-row bg-white rounded-lg shadow-md overflow-hidden">
        {/* 좌측 이미지 */}
        <div className="md:w-1/2 h-64 md:h-auto bg-gray-100">
          <img
            src={auction?.imageUrl}
            onError={(e) => {
              e.currentTarget.src = '/default.jpg'
            }}
            alt="auction"
            className="w-full h-full object-cover object-center"
          />
        </div>

        {/* 우측 내용 */}
        <div className="md:w-1/2 p-6 space-y-4">
          <button
            onClick={handleSellerClick}
            className="text-sm font-semibold text-white bg-green-600 px-3 py-1 rounded-full hover:bg-green-700"
          >
            {auction?.farmName}
          </button>

          <h2 className="text-xl font-bold text-gray-900">{auction?.title}</h2>

          <p className="text-sm text-gray-600 leading-relaxed whitespace-pre-line">
            {auction?.description}
          </p>

          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
            <button className="bg-green-500 text-white text-xs font-semibold px-3 py-1 rounded-full w-fit">
              AI 분석 지원
            </button>

            <div className="text-sm text-gray-700 space-y-1 mt-2 sm:mt-0">
              <p>
                <span className="font-semibold text-gray-900">경매 일시</span> {auction?.auctionDate}
              </p>
              <p>
                <span className="font-semibold text-gray-900">배송 출발일</span> {auction?.deliveryDate}
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between pt-2">
            <div className="flex items-center space-x-1">
              <i className="ri-heart-line text-gray-400 hover:text-red-500 text-lg cursor-pointer"></i>
              <span className="text-sm text-gray-600">{auction.likeCount}</span>
            </div>

            <CountDownButton
              auctionDate={auction?.auctionDate}
              status={auction?.status}
              auctionId={auction?.auctionId}
            />
          </div>
        </div>
      </div>

      {/* 판매 품목 */}
      <div className="mt-10">
        <h3 className="text-md font-bold border-b pb-2">세부 설명</h3>

        <p className="mt-4 text-sm text-gray-700 leading-relaxed whitespace-pre-line">
          경매에 대한 설명<br />
          • 사과도 팔고요<br />
          • 참외도 팔고요<br />
          • 있는 거는 다 팔아<br />
          • 아무튼 많은 관심 부탁해요
        </p>

        <div className="mt-6 space-y-6">
          {products.map((product, idx) => (
            <div key={product.id}>
              <ProductCard {...product} auctionDate={auction?.auctionDate} />
              {idx === products.length - 1 && <hr className="my-6 border-black-300" />}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
