import { useParams } from "react-router-dom"
import { Link } from 'react-router-dom'
import ProductCard from "../../../components/ProductCard"
import CountDownButton from "../../../components/CountDownButton"


export default function AuctionDetail() {


  const products = [
    {
      id: 1,
      imageUrl: "/images/apple.jpg",
      name: "맛있는 사과",
      description: "맛도 좋고 몸에도 좋은 사과입니다\n구매하면 후회 안 함",
      auctionDate: "2025.7.25 5:00:00",
      category: "과일",
      badges: ["무료 배송"]
    },
    {
      id: 2,
      imageUrl: "/images/apple.jpg",
      name: "맛있는 사과",
      description: "맛도 좋고 몸에도 좋은 사과입니다\n구매하면 후회 안 함",
      auctionDate: "2025.7.25 5:00:00",
      category: "과일",
      badges: ["무료 배송"]
    }
  ];

  const { id } = useParams<{ id: string }>();

  // 추후 실제 데이터를 받아오는 구조로 대체
  type AuctionStatus = "scheduled" | "active" | "closed";

  const auction: {
    auctionId: number;
    imageUrl: string;
    farmName: string;
    title: string;
    description: string;
    auctionDate: string;
    deliveryDate: string;
    likeCount: number;
    status: AuctionStatus;  // ← 여기를 명확하게
  } = {
    auctionId: 1,
    imageUrl: "https://via.placeholder.com/300",
    farmName: "싸피 농장",
    title: "경매 이름: 사과랑 배 팝니다",
    description: "농장 설명 집에 가고 싶어요",
    auctionDate: "2025-07-30 15:00:00",
    deliveryDate: "2025.7.30",
    likeCount: 20,
    status: "active",
  };


  return (
    <div className="p-8 max-w-6xl mx-auto">
      {/* 상단 영역 */}
      <div className="flex flex-col md:flex-row bg-white rounded-lg shadow-md overflow-hidden">
        {/* 좌측 이미지 */}
        <div className="md:w-1/2 h-64 md:h-auto bg-gray-100">
          <img
            src={auction.imageUrl}
            onError={(e) => {
              e.currentTarget.src = '/default.jpg';
            }}
            alt="auction"
            className="w-full h-full object-cover object-center"
          />
        </div>

        {/* 우측 내용 */}
        <div className="md:w-1/2 p-6 space-y-4">
          {/* 농장명 */}
          <button
            onClick={() => window.open(`/seller/1`, "_blank")}
            className="text-sm font-semibold text-orange-600 bg-orange-100 px-3 py-1 rounded-full hover:bg-orange-200"
          >
            {auction.farmName}
          </button>

          {/* 경매 이름 */}
          <h2 className="text-xl font-bold text-gray-900">{auction.title}</h2>

          {/* 설명 */}
          <p className="text-sm text-gray-600">{auction.description}</p>

          {/* 버튼 + 날짜 정보 */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
            <button className="bg-green-500 text-white text-xs font-semibold px-3 py-1 rounded-full hover:bg-green-600 w-fit">
              AI 분석 지원
            </button>

            <div className="text-sm text-gray-700 space-y-1 mt-2 sm:mt-0">
              <p>
                <span className="font-semibold text-gray-900">경매 일시</span> {auction.auctionDate}
              </p>
              <p>
                <span className="font-semibold text-gray-900">배송 출발일</span> {auction.deliveryDate}
              </p>
            </div>
          </div>

          {/* 좋아요 + 카운트다운 */}
          <div className="flex items-center justify-between pt-2">
            <div className="flex items-center space-x-1">
              <i className="ri-heart-line text-gray-400 hover:text-red-500 text-lg cursor-pointer"></i>
              <span className="text-sm text-gray-600">{auction.likeCount}</span>
            </div>

            <CountDownButton
              auctionDate={auction.auctionDate}
              status={auction.status}
              auctionId={auction.auctionId}
            />
          </div>
        </div>
      </div>

      {/* 아래 판매 품목은 그대로 유지 */}
      <div className="mt-10">
        <h3 className="text-md font-bold border-b pb-2">판매 품목</h3>
        <div className="mt-4 text-sm text-gray-700 whitespace-pre-line">
          경매에 대한 설명<br />
          • 사과도 팔고요<br />
          • 참외도 팔고요<br />
          • 있는 거는 다 팔아<br />
          • 아무튼 많은 관심 부탁해요
        </div>
        <div className="mt-6 space-y-6">
          {products.map((product, idx) => (
            <div key={product.id}>
              {idx === 0 && <hr className="my-6 border-gray-300" />}
              <ProductCard{...product} />
              {idx < products.length - 1 && <hr className="my-6 border-gray-300" />}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
