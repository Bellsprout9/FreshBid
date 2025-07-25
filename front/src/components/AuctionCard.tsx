import { useNavigate } from 'react-router-dom'
import CountDownButton from './CountDownButton'

type AuctionCardProps = {
  auctionId: number
  title: string
  startingPrice: number
  currentPrice: number
  likeCount: number
  endTime: string
  auctionDate: string
  deliveryDate: string
  category: string
  imageUrl: string
  farmName: string
  farmId: number
  status: 'scheduled' | 'active' | 'closed'
}

export default function AuctionCard({
  auctionId,
  title,
  startingPrice,
  currentPrice,
  likeCount,
  endTime,
  auctionDate,
  deliveryDate,
  category,
  imageUrl,
  farmName,
  farmId,
  status,
}: AuctionCardProps) {
  const navigate = useNavigate()

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'scheduled':
        return 'bg-gray-100 text-gray-800'
      case 'active':
        return 'bg-red-100 text-red-800'
      case 'closed':
        return 'bg-green-100 text-green-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const getStatusText = (status: string) => {
    switch (status) {
      case 'scheduled':
        return '예정'
      case 'active':
      case 'ending':
        return '진행중'
      case 'closed':
        return '완료'
      default:
        return '완료'
    }
  }

  const handleCardClick = () => {
    navigate(`/auction/detail/${auctionId}`, {
      state: {
        auctionId,
        title,
        currentPrice,
        startingPrice,
        imageUrl,
        farmName,
        deliveryDate,
        auctionDate,
        status,
        likeCount,
      },
    })
  }

  const handleSellerClick = (e: React.MouseEvent<HTMLSpanElement>) => {
    e.stopPropagation();
    navigate(`/seller/detail/${auctionId}`, {
      state: {
        farmName,
      },
    });
  };



  return (
    <div
      className="bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow overflow-hidden w-full max-w-xs mx-auto cursor-pointer"
      onClick={handleCardClick}
    >
      {/* 이미지 */}
      <div className="w-full h-40 bg-gray-100">
        <img
          src={imageUrl}
          onError={(e) => {
            e.currentTarget.src = '/default.jpg'
          }}
          alt={title}
          className="w-full h-full object-cover object-top"
        />
      </div>

      {/* 본문 */}
      <div className="p-4 space-y-2">
        {/* 상태 + 농가 */}
        <div className="flex justify-between items-start">
          <div className="flex items-center space-x-1">
            <span className={`px-2 py-0.5 text-xs font-medium rounded-full ${getStatusColor(status)}`}>
              {getStatusText(status)}
            </span>
            <span
              onClick={handleSellerClick}
              className="px-2 py-0.5 text-xs font-medium bg-green-500 text-white rounded-full hover:bg-green-600 transition-colors cursor-pointer"
            >
              {farmName}
            </span>
          </div>
          <div className="flex items-center space-x-1 leading-none">
            <i className="ri-heart-line text-gray-400 w-4 h-4 hover:text-red-500 cursor-pointer"></i>
            <span className="text-xs text-gray-400">{likeCount}</span>
          </div>
        </div>

        {/* 제목 */}
        <h3 className="font-semibold text-sm text-gray-900 line-clamp-1">{title}</h3>

        {/* 날짜 정보 */}
        <div className="text-xs text-gray-600 space-y-0.5">
          <div className="flex justify-between">
            <span>경매 일시</span>
            <span className="text-gray-900 font-medium">{auctionDate}</span>
          </div>
          <div className="flex justify-between">
            <span>배송 출발일</span>
            <span className="text-gray-900 font-medium">{deliveryDate}</span>
          </div>
        </div>

        {/* 카운트다운 버튼 */}
        <div onClick={(e) => e.stopPropagation()}>
          <CountDownButton
            auctionDate={auctionDate}
            status={status}
            auctionId={auctionId}
          />
        </div>
      </div>
    </div>
  )
}
