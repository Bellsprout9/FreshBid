import { Link, useParams } from "react-router-dom";
import InquiryCard from "./InquiryCard";

type InquiryData = {
<<<<<<< HEAD
	no: number;
	title: string;
	content?: string;
	isPrivate: boolean;
	author: string;
	date: string;
	hasReply?: boolean;
	replyContent?: string;
	replyAuthor?: string;
	replyDate?: string;
};
=======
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
>>>>>>> 82cc8d9 (Front/Data)

type InquiryProps = {
	newInquiry?: InquiryData;
};

const Inquiry = ({ newInquiry }: InquiryProps) => {
	const { id } = useParams();

<<<<<<< HEAD
	const defaultInquiries: InquiryData[] = [
		{
			no: 1,
			title: "사과 얼마나 맛있나요?",
			author: "윤승주",
			date: "2025.07.18",
			isPrivate: false,
			hasReply: true,
			replyAuthor: "싸피 농장",
			replyDate: "2025-07-18 12:11:00",
			replyContent: "돌이 먹다 하나가 죽어도 모를 맛!",
		},
		...Array.from({ length: 13 }, (_, i) => ({
			no: i + 2,
			title: "사과 얼마나 맛있나요?",
			author: "윤승주",
			date: "2025.07.18",
			isPrivate: true,
			hasReply: false,
		})),
	];
=======
  const defaultInquiries: InquiryData[] = []
>>>>>>> 82cc8d9 (Front/Data)

	const combinedInquiries = newInquiry ? [newInquiry, ...defaultInquiries] : defaultInquiries;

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
					총 <span className="font-semibold text-gray-700">{combinedInquiries.length}</span>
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

<<<<<<< HEAD
			{/* 문의 카드 목록 */}
			{combinedInquiries.map((item, i) => (
				<InquiryCard key={i} {...item} content={item.content ?? ""} />
			))}
		</div>
	);
};
=======
      {/* 문의 카드 목록 또는 없음 메시지 */}
      {combinedInquiries.length === 0 ? (
        <p className="text-center text-gray-400 mt-6 col-span-full">
          현재 등록된 문의가 없습니다.
        </p>
      ) : (
        combinedInquiries.map((item, i) => (
          <InquiryCard key={i} {...item} />
        ))
      )}
    </div>
  )
}
>>>>>>> 82cc8d9 (Front/Data)

export default Inquiry;
