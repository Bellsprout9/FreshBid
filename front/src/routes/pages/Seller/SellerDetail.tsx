import { useLocation, useParams } from "react-router-dom";
import { useState, useEffect } from "react";

<<<<<<< HEAD
import AuctionCard from "../../../components/AuctionCard";
import Review from "../../../components/seller/Review";
import Inquiry from "../../../components/seller/Inquiry";
=======
import LiveCard from "../../../components/Auction/LiveCard"
import Review from "../../../components/seller/Review"
import Inquiry from "../../../components/seller/Inquiry"
>>>>>>> 82cc8d9 (Front/Data)

const TABS = ["경매", "농장 리뷰 (54)", "문의"] as const;
type TabType = (typeof TABS)[number];

const SellerDetail = () => {
<<<<<<< HEAD
	const location = useLocation();
	const { id } = useParams();
	const { farmName, tab, newInquiry } = location.state || {};

	const [activeTab, setActiveTab] = useState<TabType>(tab || "경매");
	const [visibleCount, setVisibleCount] = useState(4);
=======
  const location = useLocation()
  const { id } = useParams()
  const { tab, newInquiry } = location.state || {}

  const [activeTab, setActiveTab] = useState<TabType>(tab || "경매")
>>>>>>> 82cc8d9 (Front/Data)

	useEffect(() => {
		window.scrollTo(0, 0);
	}, []);

	useEffect(() => {
		if (tab) {
			setActiveTab(tab);
		}
	}, [tab]);

<<<<<<< HEAD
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
	];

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
=======
  // ✅ 하드코딩된 판매자 정보 (farm-info/{id} 응답 기반)
  const sellerInfo = {
    nickname: "박봉팔",
    profileImage: "/farmer-profile.png",
    backgroundImage: "/default.jpg",
    phoneNumber: "010-1234-5678",
    accountNumber: "123-456-7890",
    address: "경상북도 봉화군 춘양면",
    introduction: "신선한 농산물을 정직하게 판매하는 박봉팔입니다.",
  }

  // ✅ 하드코딩된 라이브 데이터
  const sellerLives = [
    {
      id: 1,
      title: "신선한 농산물 라이브 경매",
      startDate: "2024-12-01T10:00:00",
      endDate: "2024-12-01T12:00:00",
      seller: {
        sellerId: Number(id),
        nickname: sellerInfo.nickname
      },
      auctions: [
        {
          id: 100,
          startPrice: 20000,
          currentPrice: 27500,
          likeCount: 12,
          startTime: "2024-12-01T10:00:00",
          endTime: "2024-12-01T10:10:00",
          status: "active",
          product: {
            title: "완숙 토마토 5kg",
            imageUrl: "https://via.placeholder.com/150",
            category: "채소",
            deliveryDate: "2024-12-03"
          },
          farm: {
            id: Number(id),
            name: sellerInfo.nickname
          }
        }
      ]
    }
  ]

  return (
    <div className="max-w-4xl mx-auto px-4 py-6">
      {/* 농장 상단 이미지 */}
      <div className="w-full h-40 bg-gray-100 overflow-hidden rounded-lg mb-6">
        <img
          src={sellerInfo.backgroundImage || "/default.jpg"}
          alt="농장 배너"
          className="w-full h-full object-cover"
        />
      </div>

      {/* 농장 프로필 */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-4">
          <img
            src={sellerInfo.profileImage || "/default-profile.png"}
            alt="농장주"
            className="w-16 h-16 rounded-full object-cover"
          />
          <div>
            <h2 className="text-xl font-bold text-gray-800">{sellerInfo.nickname}</h2>
            <p className="text-sm text-gray-500">{sellerInfo.introduction}</p>
          </div>
        </div>
>>>>>>> 82cc8d9 (Front/Data)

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

<<<<<<< HEAD
			{/* 탭 내용 */}
			<div className="min-h-32 text-gray-800 text-sm">
				{activeTab === "경매" && (
					<>
						<div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6">
							{auctionData.slice(0, visibleCount).map((auction) => (
								<AuctionCard key={auction.auctionId} {...auction} />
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
=======
      {/* 탭 내용 */}
      <div className="min-h-32 text-gray-800 text-sm">
        {activeTab === "경매" && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6">
            {sellerLives.map((live) => (
              <LiveCard key={live.id} live={live} />
            ))}
          </div>
        )}
>>>>>>> 82cc8d9 (Front/Data)

				{activeTab === "농장 리뷰 (54)" && (
					<div className="text-center text-gray-400 mt-10">
						<Review />
					</div>
				)}

				{activeTab === "문의" && <Inquiry newInquiry={newInquiry} />}
			</div>
		</div>
	);
};

export default SellerDetail;
