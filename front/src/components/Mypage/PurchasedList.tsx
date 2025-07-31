// GPT가 생성해준 예시입니다
// Auction 카드 그대로 쓰기에는 배송 확인 같은게 있어야 해서 그대로 가져다 쓰기 조금 어려울지도?

const PurchasedList = () => {
  const purchases = [
    { id: 1, product: '청송 사과', price: 20000, date: '2025-07-20' },
    { id: 2, product: '고창 수박', price: 30000, date: '2025-07-15' },
  ]

  return (
    <div>
      <h2 className="text-xl font-semibold mb-4">구매한 목록</h2>
      <ul className="space-y-4">
        {purchases.map(item => (
          <li key={item.id} className="p-4 border rounded shadow-sm">
            <div className="font-medium">{item.product}</div>
            <div className="text-sm text-gray-600">구매일: {item.date}</div>
            <div className="text-sm text-gray-800">금액: {item.price.toLocaleString()}원</div>
          </li>
        ))}
      </ul>
    </div>
  )
}
export default PurchasedList
