import { Link, useParams } from "react-router-dom"
import InquiryCard from "./InquiryCard"

type InquiryData = {
  no: number
  title: string
  content?: string
  isPrivate: boolean
  writer_id: number
  writer_nickname: string
  date: string
  hasReply?: boolean
  replyContent?: string
  replyAuthor?: string
  replyDate?: string
}

type InquiryProps = {
  newInquiry?: InquiryData
}

const Inquiry = ({ newInquiry }: InquiryProps) => {
  const { id } = useParams()

  // TODO: 실제 데이터를 불러오기 전에는 기본 리스트를 비워둠
  const defaultInquiries: InquiryData[] = []

  const combinedInquiries = newInquiry
    ? [newInquiry, ...defaultInquiries]
    : defaultInquiries

  return (
    <div className="mt-10 space-y-4">
      {/* 상단: 문의 작성 버튼 + 총 개수 */}
      <div className="flex items-center justify-between">
        <Link
          to={`/seller/detail/${id}/inquiry/new`}
          className="px-4 py-2 text-sm rounded border border-gray-300 hover:bg-gray-100 transition"
        >
          문의 작성
        </Link>

        <p className="text-sm text-gray-500 mr-1">
          총{" "}
          <span className="font-semibold text-gray-700">
            {combinedInquiries.length}
          </span>
          개의 문의 글이 등록되어 있습니다.
        </p>
      </div>

      {/* 테이블 헤더 */}
      <div className="grid grid-cols-4 text-sm font-semibold text-gray-600 border-b py-2">
        <div className="text-center">NO</div>
        <div className="col-span-2">제목</div>
        <div className="text-center">작성자</div>
        <div className="text-center">등록일</div>
      </div>

      {/* 문의 카드 목록 또는 비어 있을 경우 문구 */}
      {combinedInquiries.length === 0 ? (
        <p className="text-center text-sm text-gray-400 py-4">
          작성된 문의가 없습니다.
        </p>
      ) : (
        combinedInquiries.map((item, i) => (
          <InquiryCard
            key={i}
            {...item}
            content={item.content ?? ""}
          />
        ))
      )}
    </div>
  )
}

export default Inquiry
