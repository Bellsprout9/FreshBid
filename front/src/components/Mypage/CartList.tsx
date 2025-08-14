/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useEffect } from "react";
import axiosInstance from "../../api/axiosInstance";

// 장바구니 아이템 타입 정의
interface CartItem {
	id: number;
	product: string;
	quantity: number;
	price: number;
	seller: string;
	img?: string;
	origin?: string;
	status: string;
	regDate: string;
	auctionTitle?: string;
}

const CartList = () => {
	const [cartItems, setCartItems] = useState<CartItem[]>([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);

	// API에서 장바구니 목록 가져오기 (WAITING 상태의 주문들)
	const fetchCartlist = async () => {
		try {
			setLoading(true);
			setError(null);

			// 주문 목록 조회
			const response = await axiosInstance.get("/orders");
			const orderData = response.data.data || [];

			console.log("주문 데이터:", orderData);

			// WAITING 상태의 주문들만 필터링하여 장바구니로 표시
			const waitingOrders = orderData.filter((order: any) => order.status === "WAITING");

			// OrderResponseDto는 단순한 구조이므로, 상세 정보를 위해 개별 주문 조회
			const detailedOrders = await Promise.all(
				waitingOrders.map(async (order: any) => {
					try {
						const detailResponse = await axiosInstance.get(`/orders/${order.id}`);
						const detailData = detailResponse.data.data;

						// OrderDetailResponseDto에는 sellerId가 없으므로 원본 데이터의 sellerId를 추가
						return {
							...detailData,
							sellerId: order.sellerId, // 원본 OrderResponseDto의 sellerId 보존
						};
					} catch (err) {
						console.error(`주문 ${order.id} 상세 조회 실패:`, err);
						return order; // 상세 조회 실패 시 기본 데이터 사용
					}
				})
			);

			// API 응답을 CartItem 형태로 변환
			const mappedData = detailedOrders.map((order: any) => ({
				id: order.id,
				product: order.product?.name || "상품명 없음",
				quantity: 1, // 주문은 1개씩
				price: order.price || 0,
				seller: order.product?.user?.nickname || order.product?.user?.username || "판매자",
				img: order.product?.reprImgSrc,
				origin: order.product?.origin,
				status: order.status,
				regDate: order.createdAt,
				auctionTitle: order.product?.name
					? `${order.product.name} (경매 #${order.auctionId})`
					: `경매 #${order.auctionId}`,
			}));

			setCartItems(mappedData);
		} catch (err: any) {
			console.error("장바구니 조회 실패:", err);
			setError(err.response?.data?.message || "장바구니를 불러오는데 실패했습니다.");
		} finally {
			setLoading(false);
		}
	};

	// 장바구니에서 삭제 (주문 취소)
	const handleRemoveFromCart = async () => {
		alert("취소는 판매자에게 문의해주세요.");
	};

	// 결제하기
	const handlePayment = async () => {
		alert("결제 기능은 개발 중입니다.");
	};

	useEffect(() => {
		fetchCartlist();
	}, []);

	if (loading) {
		return (
			<div className="flex justify-center items-center p-8">
				<div className="text-gray-500">장바구니를 불러오는 중...</div>
			</div>
		);
	}

	if (error) {
		return <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md">{error}</div>;
	}

	return (
		<div>
			<h2 className="text-xl font-bold mb-4">장바구니</h2>
			{cartItems.length === 0 ? (
				<div className="text-center py-8">
					<p className="text-gray-500">장바구니가 비어있습니다.</p>
				</div>
			) : (
				<div className="space-y-3">
					{cartItems.map((item) => (
						<div
							key={item.id}
							className="flex shadow-sm p-4 bg-white rounded-md py-4 px-4 gap-4 items-center justify-between border border-gray-200"
						>
							{/* 왼쪽 섹션: 상품 정보 */}
							<div className="flex flex-grow gap-4 items-center">
								{/* 상품 이미지 */}
								<div className="w-20 h-20 bg-gray-100 rounded-md flex items-center justify-center border border-gray-200">
									{item.img ? (
										<img src={item.img} alt={item.product} className="w-full h-full object-cover rounded-md" />
									) : (
										<span className="text-gray-400 text-xs">이미지</span>
									)}
								</div>

								{/* 상품 정보 */}
								<div className="flex flex-col gap-2">
									<p className="text-lg font-semibold text-slate-800 truncate cursor-pointer" title={item.product}>
										{item.product}
									</p>
									{item.auctionTitle && <p className="text-sm text-gray-600 truncate">경매: {item.auctionTitle}</p>}
									<p className="text-xs text-gray-400 truncate">판매자: {item.seller}</p>
									{item.origin && <p className="text-xs text-gray-400 truncate">원산지: {item.origin}</p>}
								</div>
							</div>

							{/* 오른쪽 섹션: 수량, 가격, 액션 버튼 */}
							<div className="flex flex-col items-end gap-3">
								{/* 수량 정보 */}
								<div className="flex items-center gap-2">
									<span className="text-sm text-gray-600">수량:</span>
									<span className="text-lg font-semibold text-slate-800">{item.quantity}</span>
								</div>

								{/* 가격 정보 */}
								<div className="text-right">
									<p className="text-lg font-bold text-green-600">
										{(item.price * item.quantity).toLocaleString()}원
									</p>
								</div>

								{/* 액션 버튼 */}
								<div className="flex gap-2">
									<button
										onClick={handlePayment}
										className="px-3 py-1 bg-green-500 text-white text-sm rounded hover:bg-green-600 transition-colors"
									>
										결제
									</button>
									<button
										onClick={handleRemoveFromCart}
										className="px-3 py-1 bg-gray-500 text-white text-sm rounded hover:bg-gray-600 transition-colors"
									>
										취소
									</button>
								</div>
							</div>
						</div>
					))}

					{/* 총 금액 표시 */}
					<div className="bg-gray-50 rounded-md py-4 px-4 border border-gray-200">
						<div className="flex justify-between items-center">
							<span className="text-lg font-semibold">총 금액</span>
							<span className="text-xl font-bold text-green-600">
								{cartItems.reduce((total, item) => total + item.price * item.quantity, 0).toLocaleString()}원
							</span>
						</div>
					</div>
				</div>
			)}
		</div>
	);
};

export default CartList;
