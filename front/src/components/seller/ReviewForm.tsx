import { useState } from "react"

type ReviewFormProps = {
  onSubmit: (rating: number, content: string) => void
}

export default function ReviewForm({ onSubmit }: ReviewFormProps) {
  const [rating, setRating] = useState(0)
  const [content, setContent] = useState("")
  const [error, setError] = useState("")


  const handleSubmit = () => {
    if (rating === 0) {
      setError("별점을 입력해주세요")
      return
    }
    if (!content.trim()) {
      setError("내용을 입력해주세요")
      return
    }

    setError("")  // 에러 초기화
    onSubmit(rating, content)
    setRating(0)
    setContent("")
  }



  return (
    <div className="space-y-2">
      <p className="font-semibold text-gray-700">리뷰 작성</p>
      <div className="flex items-center space-x-1 text-yellow-400 text-xl">
        {[...Array(5)].map((_, i) => (
          <button
            key={i}
            type="button"
            onClick={() => setRating(i + 1)}
            className={i < rating ? "" : "text-gray-300"}
          >
            ★
          </button>
        ))}
      </div>
      <div className="flex space-x-2 mt-2">
        <input
          type="text"
          placeholder="리뷰를 작성해 주세요"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          className="flex-1 border border-gray-300 rounded-md px-4 py-2 text-sm"
        />
        <button
          onClick={handleSubmit}
          className="px-4 py-2 bg-green-500 text-white text-sm rounded hover:bg-green-600"
        >
          리뷰 등록
        </button>
      </div>

      {error && (
        <p className="text-red-500 text-sm mt-1">{error}</p>
      )}

    </div>
  )
}
