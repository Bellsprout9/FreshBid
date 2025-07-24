import AuctionCard from "../../../components/AuctionCard";

export default function Live() {
  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold text-gray-800 text-center">실시간 경매 조회 화면</h1>
      <p className="text-gray-600 mt-2 text-center">실시간으로 진행되는 경매 리스트를 조회할 수 있어야 합니다.</p>

      {/* 카드 리스트 영역 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2 justify-center px-2 mt-10">
        <AuctionCard
          auctionId={1}
          title="완숙 토마토 5kg"
          startingPrice={20000}
          currentPrice={27500}
          likeCount={12}
          endTime="2025-07-23T12:00:00"
          auctionDate="2025-07-22 10:00"
          deliveryDate="2025-07-24"
          category="채소"
          imageUrl="https://via.placeholder.com/150"
          farmName="정선농원"
          farmId={5}
          status="active"
        />

        <AuctionCard
          auctionId={2}
          title="유기농 감자 3kg"
          startingPrice={15000}
          currentPrice={18000}
          likeCount={5}
          endTime="2025-07-23T13:00:00"
          auctionDate="2025-07-25 11:00"
          deliveryDate="2025-07-25"
          category="채소"
          imageUrl="https://via.placeholder.com/150"
          farmName="행복농장"
          farmId={7}
          status="scheduled"
        />
      </div>
    </div>
  );
}
