// components/Mypage/WishList.tsx

import { useState, useEffect } from "react";
import axiosInstance from "../../api/axiosInstance";

interface WishBidListItem {
	id: number;
	name: string;
	isEnded: boolean;
	startDate: string;
	endDate: string;
}

const WishBidList = () => {
	const [favorites, setFavorites] = useState<WishBidListItem[]>([]);
	const [loading, setLoading] = useState(true);

	// API에서 찜 목록 가져오기
	const fetchWishlist = async () => {
		try {
			setLoading(true);
			const response = await axiosInstance.get("bookmark/live");

			// API 응답을 WishBidListItem 형태로 변환
			const mappedData = response.data.map((auc: any) => {
				const now = new Date();
				const endDate = new Date(auc.endDate);

				return {
					id: auc.liveId,
					name: auc.name,
					isEnded: endDate < now,
					startDate: auc.startDate,
					endDate: auc.endDate,
				};
			});

			// 데이터 정렬: 진행중인 것(위) -> 종료된 것(아래)
			const sortedData = mappedData.sort((a: WishBidListItem, b: WishBidListItem) => {
				if (a.isEnded === b.isEnded) {
					return b.id - a.id; // 같은 상태면 최신순
				}
				return a.isEnded ? 1 : -1; // 진행중인 것이 위로
			});

			setFavorites(sortedData);
		} catch (err) {
			console.error("찜 목록 조회 실패:", err);

			// 임시 데이터 (개발용)
			const tempData: WishBidListItem[] = [
				{
					id: 123,
					name: "여름 제철 과일 1차 경매",
					isEnded: true,
					startDate: "2025-07-18 13:00",
					endDate: "2025-07-18 15:00",
				},
				{
					id: 155,
					name: "못난이 채소 경매",
					isEnded: true,
					startDate: "2025-07-20 13:00",
					endDate: "2025-07-20 16:00",
				},
				{
					id: 155,
					name: "못난이 채소 123경매",
					isEnded: false,
					startDate: "2025-07-20 13:00",
					endDate: "2025-09-20 16:00",
				},
			];

			const sortedTempData = tempData.sort((a, b) => {
				if (a.isEnded === b.isEnded) {
					return b.id - a.id;
				}
				return a.isEnded ? 1 : -1;
			});

			setFavorites(sortedTempData);
		} finally {
			setLoading(false);
		}
	};

	// 찜 삭제
	const handleRemoveFromWishlist = async (id: number) => {
		try {
			await axiosInstance.delete(`bookmark/auction-live/${id}`);
			setFavorites(favorites.filter((item) => item.id !== id));
			alert("찜 목록에서 삭제되었습니다.");
		} catch (err) {
			console.error("찜 삭제 실패:", err);
			alert("삭제에 실패했습니다.");
		}
	};

	// 날짜 포맷팅 함수
	const formatDate = (dateString: string) => {
		const date = new Date(dateString);
		return date.toLocaleDateString("ko-KR", {
			month: "long",
			day: "numeric",
			hour: "2-digit",
			minute: "2-digit",
		});
	};

	useEffect(() => {
		fetchWishlist();
	}, []);

	if (loading) {
		return (
			<div className="flex justify-center items-center p-8">
				<div className="text-gray-500">찜 목록을 불러오는 중...</div>
			</div>
		);
	}

	if (favorites.length === 0) {
		return (
			<div>
				<h2 className="text-xl font-semibold mb-4">찜한 경매</h2>
				<div className="bg-white border border-gray-200 rounded-lg shadow-sm p-8 text-center">
					<div className="text-gray-500">찜한 경매가 없습니다.</div>
				</div>
			</div>
		);
	}

	return (
		<div>
			<h2 className="text-xl font-semibold mb-4">찜한 경매</h2>

			<div className="bg-white border border-gray-200 rounded-lg shadow-sm">
				<ul className="divide-y divide-gray-200">
					{favorites.map((item, index) => (
						<li
							key={item.id}
							className={`p-4 flex justify-between items-center ${
								item.isEnded ? "bg-gray-50 opacity-75" : "bg-white"
							} ${index === 0 ? "rounded-t-lg" : ""} ${index === favorites.length - 1 ? "rounded-b-lg" : ""}`}
						>
							<div className="flex-1">
								<div className="flex items-center space-x-2 mb-2">
									<div className={`font-medium ${item.isEnded ? "text-gray-500" : "text-gray-900"}`}>{item.name}</div>
									{item.isEnded && (
										<span className="px-2 py-1 text-xs bg-gray-200 text-gray-600 rounded-full">경매 종료</span>
									)}
									{!item.isEnded && (
										<span className="px-2 py-1 text-xs bg-green-100 text-green-600 rounded-full">진행중</span>
									)}
								</div>

								<div className={`text-sm space-y-1 ${item.isEnded ? "text-gray-400" : "text-gray-500"}`}>
									<div>시작: {formatDate(item.startDate)}</div>
									<div>종료: {formatDate(item.endDate)}</div>
								</div>
							</div>

							<div className="text-right">
								<button
									onClick={() => handleRemoveFromWishlist(item.id)}
									className="text-red-500 text-sm hover:text-red-700 transition-colors"
								>
									삭제
								</button>
							</div>
						</li>
					))}
				</ul>
			</div>
		</div>
	);
};

export default WishBidList;
