// GPT 예제입니다.
// 추후 API 연동하면서 AuctionCard 컴포넌트로 리팩토링 예정

const Wishlist = () => {
  const favorites = [
    { id: 1, product: '완주 고구마', seller: '고구마농장', price: 15000 },
    { id: 2, product: '제주 감귤', seller: '감귤농장', price: 18000 },
  ]

  return (
    <div>
      <h2 className="text-xl font-semibold mb-4">찜한 상품</h2>
      <ul className="space-y-4">
        {favorites.map(item => (
          <li key={item.id} className="p-4 border rounded shadow-sm flex justify-between items-center">
            <div>
              <div className="font-medium">{item.product}</div>
              <div className="text-sm text-gray-500">{item.seller}</div>
            </div>
            <div className="text-right">
              <div className="text-sm">{item.price.toLocaleString()}원</div>
              <button className="text-red-500 text-sm mt-1">삭제</button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
export default Wishlist
