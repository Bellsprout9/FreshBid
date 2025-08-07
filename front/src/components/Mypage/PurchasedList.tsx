const PurchasedList = () => {
	const purchases = [
		{ id: 1, product: "청송 사과", price: 20000, date: "2025-07-20", seller: "김농부", status: "결제완료" },
		{ id: 2, product: "고창 수박", price: 30000, date: "2025-07-15", seller: "이농장", status: "완료" },
		{ id: 3, product: "나주 배", price: 25000, date: "2025-07-10", seller: "박과수원", status: "취소" },
		{ id: 3, product: "나주 배", price: 25000, date: "2025-07-10", seller: "박과수원", status: "배송중" },
	];

	// 배송 상태별 스타일 반환 함수
	const getStatusStyle = (status: string) => {
		switch (status) {
			case "결제완료":
				return "text-xs text-green-500 bg-green-50 px-2 py-1 rounded";
			case "배송중":
				return "text-xs text-blue-500 bg-blue-50 px-2 py-1 rounded";
			case "완료":
				return "text-xs text-yellow-500 bg-yellow-50 px-2 py-1 rounded";
			case "취소":
				return "text-xs text-red-400 bg-red-50 px-2 py-1 rounded";
		}
	};

	return (
		<div>
			<h2 className="text-xl font-bold mb-4">구매 기록</h2>
			<div className="space-y-3">
				{purchases.map((item) => (
					<div
						key={item.id}
						className="flex flex-col shadow-sm p-4  sm:flex-row bg-white rounded-md py-4 px-4 gap-4 items-center justify-between border border-gray-200"
					>
						{/* 상품 이미지 플레이스홀더 */}
						<div className="w-20 h-20 bg-gray-100 rounded-md flex items-center justify-center border border-gray-200">
							<span className="text-gray-400 text-xs">이미지</span>
						</div>

						{/* 상품 정보 영역 */}
						<div className="flex flex-col flex-grow gap-2">
							<p className="text-lg font-semibold text-slate-800 truncate cursor-pointer" title={item.product}>
								{item.product}
							</p>
							<p className="text-xs text-gray-400 truncate">판매자: {item.seller}</p>

							{/* 구매 정보 */}
							<div className="flex flex-wrap items-center gap-3">
								<span className={getStatusStyle(item.status)}>{item.status}</span>
								<p className="text-xs text-gray-400">구매일: {item.date}</p>
								<p className="text-xs text-gray-800 font-medium">금액: {item.price.toLocaleString()}원</p>
							</div>
						</div>

						{/* 액션 버튼들 */}
						<div className="flex flex-col gap-2">
							<button className="text-blue-500 text-sm hover:text-blue-700 transition-colors whitespace-nowrap">
								상세보기
							</button>
							{item.status === "완료" && (
								<button className="text-green-500 text-sm hover:text-green-700 transition-colors whitespace-nowrap">
									리뷰작성
								</button>
							)}
						</div>
					</div>
				))}
			</div>
		</div>
	);
};

export default PurchasedList;
