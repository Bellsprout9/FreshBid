// components/Mypage/BookmarkedSellers.tsx

import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axiosInstance from "../../api/axiosInstance";

interface Seller {
	id: number;
	name: string;
	profileImage: string;
	introduction: string;
}

const BookmarkedSellers = () => {
	const [bookmarkedSellers, setBookmarkedSellers] = useState<Seller[]>([]);
	const [loading, setLoading] = useState(true);
	const navigate = useNavigate();

	// API에서 찜한 판매자 목록 가져오기
	const fetchBookmarkedSellers = async () => {
		try {
			setLoading(true);
			const response = await axiosInstance.get("bookmark/seller");
			const datas = response.data.data;
			console.log(datas);

			// 최신 북마크순으로 정렬 (id 기준 내림차순)
			const sortedData = datas.sort((a: Seller, b: Seller) => b.id - a.id);
			const mappedData = sortedData.map((seller: any) => {
				return {
					id: seller.id,
					name: seller.nickname,
					profileImage: "/default-profile.png", // public 폴더의 이미지 사용
					introduction: seller.introduction,
				};
			});
			setBookmarkedSellers(mappedData);
		} catch (err) {
			console.error("찜한 판매자 목록 조회 실패:", err);
		} finally {
			setLoading(false);
		}
	};

	// 판매자 북마크 해제
	const handleRemoveBookmark = async (sellerId: number) => {
		try {
			await axiosInstance.delete(`bookmark/seller/${sellerId}`);
			setBookmarkedSellers(bookmarkedSellers.filter((seller) => seller.id !== sellerId));
			alert("북마크에서 해제되었습니다.");
		} catch (err) {
			console.error("북마크 해제 실패:", err);
			alert("북마크 해제에 실패했습니다.");
		}
	};

	useEffect(() => {
		fetchBookmarkedSellers();
	}, []);

	if (loading) {
		return (
			<div className="flex justify-center items-center p-8">
				<div className="text-gray-500">찜한 판매자를 불러오는 중...</div>
			</div>
		);
	}

	if (bookmarkedSellers.length === 0) {
		return (
			<div>
				<h2 className="text-xl font-semibold mb-4">찜한 판매자</h2>
				<div className="bg-white border border-gray-200 rounded-lg shadow-sm p-8 text-center">
					<div className="text-gray-500">찜한 판매자가 없습니다.</div>
				</div>
			</div>
		);
	}

	return (
		<div>
			<h2 className="text-xl font-semibold mb-4">찜한 판매자</h2>

			<div className="space-y-3">
				{bookmarkedSellers.map((seller) => (
					<div
						key={seller.id}
						className="bg-white border border-gray-200 rounded-lg shadow-sm p-4 flex items-center justify-between"
					>
						<div className="flex items-center space-x-4 flex-1">
							{/* 판매자 프로필 이미지 */}
							<div className="flex-shrink-0">
								<img
									src={seller.profileImage}
									alt={`${seller.name} 프로필`}
									className="w-12 h-12 rounded-full object-cover border-2 border-gray-200"
								/>
							</div>

							{/* 판매자 정보 */}
							<div className="flex-1 min-w-0">
								<div className="flex items-center space-x-2">
									<button
										onClick={() => navigate(`/seller/detail/${seller.id}`)}
										className="font-medium text-gray-900 hover:text-green-600 transition-colors cursor-pointer"
									>
										{seller.name}
									</button>
									<span className="px-2 py-1 text-xs bg-green-100 text-green-600 rounded-full">판매자</span>
								</div>
								<div className="text-sm text-gray-500 mt-1 line-clamp-2">{seller.introduction}</div>
							</div>
						</div>

						{/* 북마크 해제 버튼 */}
						<div className="flex-shrink-0">
							<button
								onClick={() => handleRemoveBookmark(seller.id)}
								className="text-red-500 text-sm hover:text-red-700 transition-colors"
							>
								삭제
							</button>
						</div>
					</div>
				))}
			</div>
		</div>
	);
};

export default BookmarkedSellers;
