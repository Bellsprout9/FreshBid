// import React from 'react';
import { useEffect, useState } from "react";
import axiosInstance from "../../api/axiosInstance";
import LiveCard from "../../components/Auction/LiveCard";
import Carousel from "../../components/Carousel";
import LiveGuideline from "../../components/LiveGuideline";
import dayjs from "dayjs";
import { useNavigate } from "react-router-dom";

type AuctionStatus = "scheduled" | "active" | "closed";

type AuctionInLive = {
	auctionId: number;
	startPrice: number;
	currentPrice: number;
	likeCount: number;
	startTime: string;
	endTime: string;
	status?: AuctionStatus;
	product: {
		title: string;
		imageUrl: string;
		category: string;
		deliveryDate: string;
	};
	farm: {
		id: number;
		name: string;
	};
};

type LiveListItem = {
	id: number;
	title: string;
	startDate: string;
	endDate: string;
	seller: {
		sellerId: number;
		nickname: string;
	};
	auctions: AuctionInLive[];
};

type ApiResponse<T> = {
	success: boolean;
	message: string;
	data: {
		content: T[];
	};
};

function getStatusByTime(startTime: string, endTime: string): AuctionStatus {
	const now = dayjs();
	if (now.isBefore(dayjs(startTime))) return "scheduled";
	if (now.isAfter(dayjs(endTime))) return "closed";
	return "active";
}

const majorCategories = [
	{ id: 1, name: "채소류", icon: "🥬" },
	{ id: 2, name: "과일류", icon: "🍎" },
	{ id: 3, name: "곡물류", icon: "🌾" },
	{ id: 4, name: "견과류", icon: "🥜" },
	{ id: 5, name: "버섯류", icon: "🍄" },
	{ id: 6, name: "해조류", icon: "🌊" },
];

export default function Home() {
	const [liveList, setLiveList] = useState<LiveListItem[]>([]);
	const [currentIndex, setCurrentIndex] = useState(0);
	const navigate = useNavigate();

	useEffect(() => {
		axiosInstance
			.get<ApiResponse<LiveListItem>>("/auction/live", {
				params: {
					page: 0,
					size: 30,
				},
			})
			.then((res) => {
				const normalized = res.data.data.content.map((live) => ({
					...live,
					auctions: live.auctions.map((a) => ({
						...a,
						status: getStatusByTime(a.startTime, a.endTime),
					})),
				}));
				setLiveList(normalized);
			})
			.catch((err) => {
				console.error("❌ 라이브 불러오기 실패:", err);
			});
	}, []);

	// 진행중인 라이브만 필터링
	const activeLives = liveList
		.map((live) => {
			const auctionsWithStatus = live.auctions.map((a) => ({
				...a,
				status: getStatusByTime(a.startTime, a.endTime),
			}));
			return { ...live, auctions: auctionsWithStatus };
		})
		.filter((live) => {
			const isLiveActive = dayjs().isAfter(dayjs(live.startDate)) && dayjs().isBefore(dayjs(live.endDate));
			return isLiveActive;
		});

	// 현재 표시할 라이브들 (최대 4개)
	const visibleLives = activeLives.slice(currentIndex, currentIndex + 4);
	const totalPages = Math.ceil(activeLives.length / 4);

	const handlePrev = () => {
		setCurrentIndex((prev) => Math.max(0, prev - 4));
	};

	const handleNext = () => {
		setCurrentIndex((prev) => Math.min(activeLives.length - 4, prev + 4));
	};

	const handleCategoryClick = (categoryId: number) => {
		navigate(`/auction/category?category=${categoryId}`);
	};

	return (
		<div className="px-auto space-y-12">
			{/* 히어로 섹션 */}
			<section className="relative">
				<Carousel></Carousel>
				<div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
					<h1 className="text-4xl md:text-6xl font-bold mb-6 text-white">특별한 상품을 발견하세요</h1>
					<p className="text-xl xl:text-2xl mb-8 text-green-100">
						신뢰할 수 있는 온라인 경매 플랫폼에서 원하는 상품을 만나보세요
					</p>
					{/*  버튼 추후 수정 */}
					{/* <div className="flex justify-center gap-4">
						<button className="border border-white text-white px-8 py-3 rounded-lg text-lg font-semibold hover:bg-white hover:text-green-600 transition duration-200">
							경매 시작하기
						</button>
						<button className="border border-white text-white px-8 py-3 rounded-lg text-lg font-semibold hover:bg-white hover:text-green-600 transition duration-200">
							상품 둘러보기
						</button>
					</div> */}
				</div>
			</section>

			{/* 실시간 인기 경매 */}
			<section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
				<div className="text-center mb-12">
					<h2 className="text-3xl font-bold text-gray-900 mb-4">🔥 실시간 인기 경매</h2>
					<p className="text-gray-600 text-lg">지금 가장 핫한 경매 상품들을 확인해보세요</p>
				</div>

				{activeLives.length === 0 ? (
					<div className="text-center py-12">
						<p className="text-gray-400 text-lg">진행 중인 라이브가 없습니다</p>
					</div>
				) : (
					<div className="relative">
						{/* 이전 버튼 */}
						{activeLives.length > 4 && currentIndex > 0 && (
							<button
								onClick={handlePrev}
								className="absolute left-0 top-1/2 transform -translate-y-1/2 -translate-x-4 z-10 bg-white rounded-full p-2 shadow-lg hover:shadow-xl transition-shadow duration-200"
							>
								<svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
									<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
								</svg>
							</button>
						)}

						{/* 다음 버튼 */}
						{activeLives.length > 4 && currentIndex + 4 < activeLives.length && (
							<button
								onClick={handleNext}
								className="absolute right-0 top-1/2 transform -translate-y-1/2 translate-x-4 z-10 bg-white rounded-full p-2 shadow-lg hover:shadow-xl transition-shadow duration-200"
							>
								<svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
									<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
								</svg>
							</button>
						)}

						<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
							{visibleLives.map((live) => (
								<LiveCard key={live.id} live={live} />
							))}
						</div>

						{/* 페이지 인디케이터 */}
						{activeLives.length > 4 && (
							<div className="flex justify-center mt-6 space-x-2">
								{Array.from({ length: totalPages }, (_, i) => (
									<button
										key={i}
										onClick={() => setCurrentIndex(i * 4)}
										className={`w-2 h-2 rounded-full transition-colors duration-200 ${
											Math.floor(currentIndex / 4) === i ? "bg-green-500" : "bg-gray-300"
										}`}
									/>
								))}
							</div>
						)}
					</div>
				)}
			</section>

			{/* 카테고리별 상품 */}
			<section className="bg-white">
				<div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
					<div className="text-center mb-12">
						<h2 className="text-3xl font-bold text-gray-900 mb-4">카테고리별 상품</h2>
						<p className="text-gray-600 text-lg">다양한 카테고리의 경매 상품을 만나보세요</p>
					</div>

					<div className="grid grid-cols-2 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
						{majorCategories.map((category) => (
							<div
								key={category.id}
								onClick={() => handleCategoryClick(category.id)}
								className="text-center p-6 border rounded-lg hover:shadow-md transition-shadow duration-200 cursor-pointer hover:border-green-300 hover:bg-green-50"
							>
								<div className="text-4xl mb-3">{category.icon}</div>
								<h3 className="font-semibold text-gray-900">{category.name}</h3>
							</div>
						))}
					</div>
				</div>
			</section>

			{/* 경매 가이드라인 */}
			<LiveGuideline />

			{/* 실시간 경매 이용 이유 */}
			<section className="bg-white">
				<div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
					<div className="text-center mb-12">
						<h2 className="text-3xl font-bold text-gray-900 mb-4">FreshBid를 사용해야하는 이유</h2>
						<p className="text-gray-600 text-lg">거품은 내리고 상품은 올리고!</p>
					</div>

					<div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
						{[
							{
								icon: "🤝",
								title: "중간 과정 없이 빠르게",
								description: "중간 유통과정 없이 실시간으로 판매자와 소비자 연결",
							},
							{
								icon: "🥬",
								title: "신선한 먹거리",
								description: "신선도 체크 AI로 안심 구매",
							},
							{
								icon: "🤚",
								title: "수신호 입찰",
								description: "온라인에서 생생한 경험",
							},
						].map((feature, index) => (
							<div key={index} className="text-center relative">
								{/* 세로 선 - 첫 번째와 두 번째 항목 사이 */}
								{index === 0 && (
									<div className="hidden md:block absolute top-1/2 right-0 transform translate-x-4 -translate-y-1/2 w-px h-16 bg-gray-300"></div>
								)}
								{/* 세로 선 - 두 번째와 세 번째 항목 사이 */}
								{index === 1 && (
									<div className="hidden md:block absolute top-1/2 right-0 transform translate-x-4 -translate-y-1/2 w-px h-16 bg-gray-300"></div>
								)}
								<div className="w-20 h-20 mx-auto mb-4 bg-gray-200 rounded-full flex items-center justify-center">
									<span className="text-3xl">{feature.icon}</span>
								</div>
								<h3 className="text-lg font-semibold text-gray-900 mb-2">{feature.title}</h3>
								<p className="text-gray-600">{feature.description}</p>
							</div>
						))}
					</div>
				</div>
			</section>
		</div>
	);
}
