// axios 요청 검증 필요

import { useEffect, useState } from "react"
import axiosInstance from "../../api/axiosInstance"
import { useUserStore } from "../../stores/useUserStore"

interface UserProfile {
  username: string
  nickname: string
  phoneNumber: string
  email: string
  address: string
}

const EditProfile = () => {
  const [form, setForm] = useState<UserProfile | null>(null)
  const [loading, setLoading] = useState(true)

  // 토큰은 Zustand에서 가져오거나 localStorage에서 꺼내올 수 있음
  const token = useUserStore().accessToken

  // 초기 데이터 요청
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        await axiosInstance.get<UserProfile>("/my-page", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        })
        .then((res) => setForm(res.data))
        .catch ((err) => console.error("회원정보를 불러오는 중 오류 발생", err))
        }
        finally {
        setLoading(false)
      }
    }

    fetchProfile()
  }, [token])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!form) return
    const { name, value } = e.target
    setForm({ ...form, [name]: value })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await axiosInstance.patch("/api/user/profile", form, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
      alert("회원정보가 수정되었습니다.")
    } catch (err) {
      console.error("회원정보 수정 실패", err)
      alert("수정에 실패했습니다.")
    }
  }

  if (loading || !form) {
    return <div className="text-center text-gray-500">회원정보를 불러오는 중...</div>
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-xl">
      <h2 className="text-xl font-semibold mb-2">회원정보 수정</h2>

      <div>
        <label className="block text-sm font-medium mb-1">아이디 (username)</label>
        <input
          type="text"
          value={form.username}
          disabled
          className="bg-gray-100 border px-3 py-2 rounded w-full"
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">닉네임</label>
        <input
          type="text"
          name="nickname"
          value={form.nickname}
          onChange={handleChange}
          className="border px-3 py-2 rounded w-full"
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">이메일</label>
        <input
          type="email"
          value={form.email}
          disabled
          className="bg-gray-100 border px-3 py-2 rounded w-full"
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">휴대폰 번호</label>
        <input
          type="text"
          name="phoneNumber"
          value={form.phoneNumber}
          onChange={handleChange}
          className="border px-3 py-2 rounded w-full"
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">주소</label>
        <input
          type="text"
          name="address"
          value={form.address}
          onChange={handleChange}
          className="border px-3 py-2 rounded w-full"
        />
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          className="bg-green-500 text-white px-6 py-2 rounded hover:bg-green-600"
        >
          저장
        </button>
      </div>
    </form>
  )
}

export default EditProfile
