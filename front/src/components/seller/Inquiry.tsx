import InquiryCard from "./InquiryCard"

const Inquiry = () => {
  // 하드코딩된 문의 데이터
  const inquiries = [
    {
      no: 14,
      title: "사과 얼마나 맛있나요? [1]",
      author: "윤승주",
      date: "25.07.18",
      isPrivate: false,
      hasReply: true,
      replyAuthor: "싸피 농장",
      replyDate: "2025-07-18 12:11:00",
      replyContent: "아주 맛있습니다~",
    },
    ...Array.from({ length: 13 }, (_, i) => ({
      no: 14,
      title: "사과 얼마나 맛있나요? [1]",
      author: "윤승주",
      date: "25.07.18",
      isPrivate: true,
      hasReply: false,
    })),
  ]

  return (
    <div className="mt-10 space-y-4">
      <p className="text-sm text-gray-500 text-right mr-1">
        총 <span className="font-semibold text-gray-700">14</span>개의 문의 글이 등록되어 있습니다.
      </p>

      {/* 테이블 헤더 */}
      <div className="grid grid-cols-4 text-sm font-semibold text-gray-600 border-b py-2">
        <div className="text-center">NO</div>
        <div className="col-span-2">제목</div>
        <div className="text-center">작성자</div>
        <div className="text-center">등록일</div>
      </div>

      {/* 문의 카드 목록 */}
      {inquiries.map((item, i) => (
        <InquiryCard key={i} {...item} />
      ))}
    </div>
  )
}

export default Inquiry
