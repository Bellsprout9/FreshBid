import { FaLock } from "react-icons/fa"
import { Link } from "react-router-dom"

type InquiryCardProps = {
  no: number
  title: string
  content: string
  writer_id: number
  writer_nickname: string
  date: string
  isPrivate?: boolean
  hasReply?: boolean
  replyContent?: string
  replyAuthor?: string
  replyDate?: string
}

export default function InquiryCard({
  no,
  title,
  content,
  writer_id,
  writer_nickname,
  date,
  isPrivate = false,
  hasReply = false,
  replyContent,
  replyAuthor,
  replyDate,
}: InquiryCardProps) {
  return (
    <div className="space-y-2">
      {/* 질문 행 */}
      <div className="grid grid-cols-4 items-center text-sm py-2 border-b">
        <div className="text-center">{no}</div>
        <div className="col-span-2 flex items-center space-x-1">
          <Link
            to={`/inquiry/detail/${no}`}
            state={{
              title,
              writer_nickname,
              writer_id,
              date,
              isPrivate,
              hasReply,
              replyContent,
              replyAuthor,
              replyDate,
              content,
            }}
            className="text-gray-800 hover:underline"
          >
            {title}
          </Link>
          {isPrivate && <FaLock className="text-gray-400 text-xs" />}
        </div>
        <div className="text-center text-gray-700">{writer_nickname}</div>
        <div className="text-center text-gray-500">{date}</div>
      </div>

      {/* 답변이 있을 경우 */}
      {hasReply && (
        <div className="ml-16 bg-orange-50 border-l-4 border-orange-300 p-3 rounded text-sm text-gray-700">
          <p className="font-semibold text-orange-800 mb-1">
            {replyAuthor}{" "}
            <span className="text-xs text-gray-500">({replyDate})</span>
          </p>
          <p>{replyContent}</p>
        </div>
      )}
    </div>
  )
}
