// components/Mypage/WishList.tsx

import { useState, useEffect } from "react";
import axiosInstance from "../../api/axiosInstance";
import { useNavigate } from "react-router";

interface WishBidListItem {
	id: number;
	title: string;
	status: "before" | "ongoing" | "ended"; // 상태 타입 변경
	startDate: string;
	endDate: string;
}

const WishBidList = () => {
	const [favorites, setFavorites] = useState<WishBidListItem[]>([]);
	const [loading, setLoading] = useState(true);
	const navigate = useNavigate();
	// 경매 상태 판별 함수
	const getAuctionStatus = (startDate: string, endDate: string): "before" | "ongoing" | "ended" => {
		const now = new Date();
		const start = new Date(startDate);
		const end = new Date(endDate);

		if (now < start) {
			return "before"; // 시작 전
		} else if (now >= start && now <= end) {
			return "ongoing"; // 진행 중
		} else {
			return "ended"; // 종료됨
		}
	};

	// API에서 찜 목록 가져오기
	const fetchWishlist = async () => {
		try {
			setLoading(true);
			const response = await axiosInstance.get("bookmark/live");
			const datas = response.data.data;

			console.log(datas);
			// API 응답을 WishBidListItem 형태로 변환
			const mappedData = datas.map((auc: any) => {
				return {
					id: auc.id,
					title: auc.title,
					status: getAuctionStatus(auc.startDate, auc.endDate),
					startDate: auc.startDate,
					endDate: auc.endDate,
				};
			});

			// 데이터 정렬: 진행중 -> 시작전 -> 종료된 것 순서
			const sortedData = mappedData.sort((a: WishBidListItem, b: WishBidListItem) => {
				const statusOrder = { ongoing: 1, before: 2, ended: 3 };

				if (statusOrder[a.status] !== statusOrder[b.status]) {
					return statusOrder[a.status] - statusOrder[b.status];
				}

				// 같은 상태면 최신순 (시작일 기준 내림차순)
				return new Date(b.startDate).getTime() - new Date(a.startDate).getTime();
			});

			setFavorites(sortedData);
		} catch (err) {
			console.error("찜 목록 조회 실패:", err);
		} finally {
			setLoading(false);
		}
	};

	// 찜 삭제
	const handleRemoveFromWishlist = async (id: number) => {
		try {
			await axiosInstance.delete(`bookmark/live/${id}`);
			setFavorites(favorites.filter((item) => item.id !== id));
			alert("찜 목록에서 삭제되었습니다.");
		} catch (err) {
			console.error("찜 삭제 실패:", err);
			alert("삭제에 실패했습니다.");
		}
	};

	// 상태별 스타일 반환 함수
	const getStatusStyle = (status: "before" | "ongoing" | "ended") => {
		switch (status) {
			case "before":
				return {
					text: "시작 전",
					className: "text-xs text-blue-500 bg-blue-50 px-2 py-1 rounded",
				};
			case "ongoing":
				return {
					text: "진행중",
					className: "text-xs text-green-500 bg-green-50 px-2 py-1 rounded",
				};
			case "ended":
				return {
					text: "경매 종료",
					className: "text-xs text-red-400 bg-red-50 px-2 py-1 rounded",
				};
			default:
				return {
					text: "알 수 없음",
					className: "text-xs text-gray-400 bg-gray-50 px-2 py-1 rounded",
				};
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
			<h2 className="text-xl font-bold mb-4">찜한 경매</h2>
			<div className="space-y-3">
				{favorites.map((item) => {
					const statusInfo = getStatusStyle(item.status);

					return (
						<div onClick={() => navigate(`/live/detail/${item.id}`)}
							key={item.id}
							className="flex flex-col sm:flex-row bg-white shadow-sm p-4 rounded-md py-4 px-4 gap-4 items-center justify-between border border-gray-200 cursor-pointer"
						>
							{/* 경매 정보 영역 */}
							<div className="flex flex-col flex-grow gap-2">
								<p className="text-lg font-semibold text-slate-800 truncate cursor-pointer" title={item.title}>
									{item.title}
								</p>

								{/* 상태 및 날짜 정보 */}
								<div className="flex flex-wrap items-center gap-3">
									<span className={statusInfo.className}>{statusInfo.text}</span>
									<p className="text-xs text-gray-400">시작: {formatDate(item.startDate)}</p>
									<p className="text-xs text-gray-400">종료: {formatDate(item.endDate)}</p>
								</div>
							</div>

							{/* 삭제 버튼 */}
							<button
								onClick={() => handleRemoveFromWishlist(item.id)}
								className="text-red-500 text-sm hover:text-red-700 transition-colors whitespace-nowrap"
							>
								삭제
							</button>
						</div>
					);
				})}
			</div>
		</div>
	);
};

export default WishBidList;
