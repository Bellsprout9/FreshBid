import { FaStar, FaRegStar } from "react-icons/fa"

type ReviewCardProps = {
  username: string
  rating: number // 1 ~ 5
  content: string
  date?: string
  imageUrl?: string
  reply?: string
}

export default function ReviewCard({
  username,
  rating,
  content,
  date,
  imageUrl,
  reply,
}: ReviewCardProps) {
  return (
    <div className="border rounded-lg p-5 shadow-md bg-white space-y-4">
      {/* 상단: 유저명 + 날짜 */}
      <div className="flex justify-between items-start">
        <div>
          <p className="text-base font-semibold text-gray-800">{username}</p>
          <div className="flex items-center text-yellow-400 text-sm mt-1">
            {[...Array(5)].map((_, i) =>
              i < rating ? (
                <FaStar key={i} />
              ) : (
                <FaRegStar key={i} className="text-gray-300" />
              )
            )}
          </div>
        </div>
        {date && (
          <span className="text-xs text-gray-400 whitespace-nowrap">
            {date}
          </span>
        )}
      </div>

      {/* 이미지 */}
      {imageUrl && (
        <div className="flex justify-center">
          <img
            src={imageUrl}
            alt="리뷰 이미지"
            className="w-32 h-32 object-cover rounded-md border"
          />
        </div>
      )}

      {/* 리뷰 내용 - 중앙 정렬 */}
      <div className="flex">
        <p className="text-sm text-gray-800 text-center whitespace-pre-line max-w-[90%]">
          {content}
        </p>
      </div>

      {/* 농장주 답변 */}
      {reply && (
        <div className="bg-gray-100 border-l-4 border-green-400 p-3 rounded-md">
          <p className="text-sm font-semibold text-green-800 mb-1">농장주 답변</p>
          <p className="text-sm text-gray-700 whitespace-pre-line">{reply}</p>
        </div>
      )}
    </div>
  )
}
