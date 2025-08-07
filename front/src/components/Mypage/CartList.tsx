import { useState, useEffect } from "react";
import axiosInstance from "../../api/axiosInstance";

interface CartItem {
	id: number;
	product: string;
	quantity: number;
	price: number;
	seller: string;
	img: string;
	origin: string;
	status: string;
	regDate: string;
}

const CartList = () => {
	const [cartItems, setCartItems] = useState<CartItem[]>([]);
	const [loading, setLoading] = useState(true);

	// API에서 장바구니 목록 가져오기
	const fetchCartlist = async () => {
		try {
			setLoading(true);
			const response = await axiosInstance.get("cart");
			const datas = response.data.data;

			console.log(datas);

			// API 응답을 CartItem 형태로 변환
			const mappedData = datas.map((product: any, index: number) => {
				return {
					id: index + 1, // API에 id가 없다면 임시로 index 사용
					product: product.name,
					quantity: product.spec || 1, // spec을 수량으로 사용하거나 기본값 1
					price: product.price,
					seller: product.farmName,
					img: product.img,
					origin: product.origin,
					status: product.status,
					regDate: product.regDate,
				};
			});

			setCartItems(mappedData);
		} catch (err) {
			console.error("장바구니 조회 실패:", err);
		} finally {
			setLoading(false);
		}
	};

	// // 장바구니에서 삭제
	// const handleRemoveFromCart = async (id: number) => {
	// 	try {
	// 		// 실제 삭제 API 호출
	// 		await axiosInstance.delete(`cart/${id}`, {
	// 			headers: {
	// 				Authorization: "Bearer: sjadfkzn,zxmncv,mxnc",
	// 			},
	// 		});
	// 		setCartItems(cartItems.filter((item) => item.id !== id));
	// 		alert("장바구니에서 삭제되었습니다.");
	// 	} catch (err) {
	// 		console.error("장바구니 삭제 실패:", err);
	// 		alert("삭제에 실패했습니다.");
	// 	}
	// };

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

	if (cartItems.length === 0) {
		return (
			<div>
				<h2 className="text-xl font-bold mb-4">장바구니</h2>
				<div className="bg-white border border-gray-200 rounded-lg shadow-sm p-8 text-center">
					<div className="text-gray-500">장바구니가 비어있습니다.</div>
				</div>
			</div>
		);
	}

	return (
		<div>
			<h2 className="text-xl font-bold mb-4">장바구니</h2>
			<div className="space-y-3">
				{cartItems.map((item) => (
					<div
						key={item.id}
						className="flex flex-col sm:flex-row shadow-sm bg-white rounded-md py-4 px-4 gap-4 items-center justify-between border border-gray-200"
					>
						{/* 상품 이미지 */}
						<div className="w-20 h-20 bg-gray-100 rounded-md flex items-center justify-center border border-gray-200">
							{item.img ? (
								<img src={item.img} alt={item.product} className="w-full h-full object-cover rounded-md" />
							) : (
								<span className="text-gray-400 text-xs">이미지</span>
							)}
						</div>

						{/* 상품 정보 영역 */}
						<div className="flex flex-col flex-grow gap-2">
							<p className="text-lg font-semibold text-slate-800 truncate cursor-pointer" title={item.product}>
								{item.product}
							</p>
							<p className="text-xs text-gray-400 truncate">판매자: {item.seller}</p>
							<p className="text-xs text-gray-400 truncate">원산지: {item.origin}</p>
							<p className="text-xs text-gray-400 truncate">상태: {item.status}</p>

							{/* 수량 조절 및 가격 정보 */}
							<div className="flex flex-wrap items-center gap-3">
								<div className="flex items-center gap-2">
									<span className="text-xs text-gray-400">수량:</span>
									<div className="flex items-center gap-1">
										<span className="text-sm font-medium px-2">{item.quantity}</span>
									</div>
								</div>
								<p className="text-xs text-gray-800 font-medium">
									가격: {(item.price * item.quantity).toLocaleString()}원
								</p>
							</div>
						</div>

						{/* 액션 버튼 영역 */}
						<div className="flex flex-col gap-2">
							<button className="text-blue-500 text-sm hover:text-blue-700 transition-colors whitespace-nowrap">
								결제하기
							</button>
							<button
								onClick={() => alert("결제 취소시 수수료가 부과됩니다")}
								className="text-red-500 text-sm hover:text-red-700 transition-colors whitespace-nowrap"
							>
								취소하기
							</button>
						</div>
					</div>
				))}

				{/* 총 금액 표시 */}
				<div className="bg-gray-50 rounded-md py-4 px-4 border border-gray-200">
					<div className="flex justify-between items-center">
						<span className="text-lg font-semibold">총 금액</span>
						<span className="text-xl font-bold text-blue-600">
							{cartItems.reduce((total, item) => total + item.price * item.quantity, 0).toLocaleString()}원
						</span>
					</div>
				</div>
			</div>
		</div>
	);
};

export default CartList;
