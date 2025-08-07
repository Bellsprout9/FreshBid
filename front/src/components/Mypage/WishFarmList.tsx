// components/Mypage/WishList.tsx

import { useState, useEffect } from "react";
import axiosInstance from "../../api/axiosInstance";

interface WishlistItem {
	id: number;
	product: string;
	seller: string;
	price: number;
	isEnded: boolean; // 경매 종료 여부
	endDate?: string; // 종료 날짜 (선택적)
}

const Wishlist = () => {
	const [favorites, setFavorites] = useState<WishlistItem[]>([]);
	const [loading, setLoading] = useState(true);

	// API에서 찜 목록 가져오기
	const fetchWishlist = async () => {
		try {
			setLoading(true);
			const response = await axiosInstance.get("wishlist");

			// 데이터 정렬: 진행중인 것(위) -> 종료된 것(아래)
			const sortedData = response.data.sort((a: WishlistItem, b: WishlistItem) => {
				if (a.isEnded === b.isEnded) {
					return b.id - a.id; // 같은 상태면 최신순
				}
				return a.isEnded ? 1 : -1; // 진행중인 것이 위로
			});

			setFavorites(sortedData);
		} catch (err) {
			console.error("찜 목록 조회 실패:", err);

			// 임시 데이터 (개발용)
			const tempData: WishlistItem[] = [
				{ id: 3, product: "논산 딸기", seller: "딸기농장", price: 25000, isEnded: false },
				{ id: 2, product: "제주 감귤", seller: "감귤농장", price: 18000, isEnded: false },
				{ id: 1, product: "완주 고구마", seller: "고구마농장", price: 15000, isEnded: true, endDate: "2025-01-05" },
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
			await axiosInstance.delete(`wishlist/${id}`);
			setFavorites(favorites.filter((item) => item.id !== id));
			alert("찜 목록에서 삭제되었습니다.");
		} catch (err) {
			console.error("찜 삭제 실패:", err);
			alert("삭제에 실패했습니다.");
		}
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
				<h2 className="text-xl font-semibold mb-4">찜한 상품</h2>
				<div className="bg-white border border-gray-200 rounded-lg shadow-sm p-8 text-center">
					<div className="text-gray-500">찜한 상품이 없습니다.</div>
				</div>
			</div>
		);
	}

	return (
		<div>
			<h2 className="text-xl font-semibold mb-4">찜한 상품</h2>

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
								<div className="flex items-center space-x-2">
									<div className={`font-medium ${item.isEnded ? "text-gray-500" : "text-gray-900"}`}>
										{item.product}
									</div>
									{item.isEnded && (
										<span className="px-2 py-1 text-xs bg-gray-200 text-gray-600 rounded-full">경매 종료</span>
									)}
									{!item.isEnded && (
										<span className="px-2 py-1 text-xs bg-green-100 text-green-600 rounded-full">진행중</span>
									)}
								</div>
								<div className={`text-sm ${item.isEnded ? "text-gray-400" : "text-gray-500"}`}>{item.seller}</div>
								{item.isEnded && item.endDate && (
									<div className="text-xs text-gray-400 mt-1">종료일: {item.endDate}</div>
								)}
							</div>

							<div className="text-right">
								<div className={`text-sm font-medium ${item.isEnded ? "text-gray-500" : "text-gray-900"}`}>
									{item.price.toLocaleString()}원
								</div>
								<button
									onClick={() => handleRemoveFromWishlist(item.id)}
									className="text-red-500 text-sm mt-1 hover:text-red-700 transition-colors"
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

export default Wishlist;
