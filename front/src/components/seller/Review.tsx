import { useState } from "react"
import ReviewCard from "./ReviewCard"
import ReviewForm from "./ReviewForm"

type ReviewData = {
  username: string
  rating: number
  content: string
  date: string
  auctionTitle: string
  imageUrl?: string
  reply?: string
}

const Review = () => {
  const [reviews, setReviews] = useState<ReviewData[]>([])

  const handleReviewSubmit = (rating: number, content: string) => {
    const newReview: ReviewData = {
      username: "윤승주",
      rating,
      content,
      date: new Date().toISOString().slice(0, 10),
      auctionTitle: "사과랑 배 팝니다",
    }

    setReviews((prev) => [newReview, ...prev])
  }

  return (
    <div className="mt-8 space-y-10">
      {/* 리뷰 작성 영역 */}
      <ReviewForm onSubmit={handleReviewSubmit} />


      {/* 등록된 리뷰 목록 */}
      {reviews.length === 0 ? (
        <p className="text-gray-500 text-sm text-center">첫 리뷰를 작성해보세요!</p>
      ) : (
        reviews.map((review, index) => (
          <ReviewCard key={index} {...review} />
        ))
      )}

    </div>
  )
}

export default Review
