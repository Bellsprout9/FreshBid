// components/Auction/CountDownButton.tsx
import { useState, useEffect } from 'react'
import dayjs from 'dayjs'
import { useUserStore } from '../../stores/useUserStore'

type CounterProps = {
  auctionDate: string
  status: 'scheduled' | 'active' | 'closed'
  auctionId: number
  sellerId: number
}

export default function CountDownButton({ auctionDate, status, auctionId, sellerId }: CounterProps) {
  const [remaining, setRemaining] = useState<number>(dayjs(auctionDate).diff(dayjs(), 'second'))
  const { isLoggedIn } = useUserStore()

  useEffect(() => {
    const interval = setInterval(() => {
      setRemaining(dayjs(auctionDate).diff(dayjs(), 'second'))
    }, 1000)

    return () => clearInterval(interval)
  }, [auctionDate])

  const formatTime = (sec: number) => {
    if (sec <= 0) return '00:00:00'

    const days = Math.floor(sec / (60 * 60 * 24))
    const hours = Math.floor((sec % (60 * 60 * 24)) / 3600)
    const minutes = Math.floor((sec % 3600) / 60)
    const seconds = sec % 60

    const hh = String(hours).padStart(2, '0')
    const mm = String(minutes).padStart(2, '0')
    const ss = String(seconds).padStart(2, '0')

    return days > 0 ? `${days}일 ${hh}:${mm}:${ss}` : `${hh}:${mm}:${ss}`
  }

  const isBeforeStart = remaining > 0
  const isWaitingToStart = status === 'scheduled' && remaining <= 0
  const isLive = !isBeforeStart && status === 'active'
  const isEnded = status === 'closed'

  const buttonStyle = isLive
    ? 'bg-red-500 hover:bg-red-600 text-white'
    : isEnded
    ? 'bg-green-200 text-green-800 cursor-not-allowed'
    : 'bg-gray-300 text-white'

  const buttonText = isEnded
    ? '완료'
    : isBeforeStart
    ? `경매 시작 ${formatTime(remaining)}`
    : isWaitingToStart
    ? '시작 대기 중'
    : '라이브 입장'

  // 🔐 하드코딩된 사용자 ID
  const userId = 301

  const targetUrl = `/webrtc/${auctionId}?type=${userId === sellerId ? 'host' : 'participant'}`

  const handleClick = (e: React.MouseEvent) => {
    if (!isLive) {
      e.preventDefault()
      e.stopPropagation()
      return false
    }
    
    if (!isLoggedIn) {
      e.preventDefault()
      e.stopPropagation()
      alert('로그인하고 경매에 참여해보세요!')
      return false
    }
  }

  return (
    <a
      href={isLive ? targetUrl : undefined}
      className={`block text-center px-4 py-2 rounded-full text-base font-semibold transition-colors mt-3 ${buttonStyle}`}
      onClick={handleClick}
    >
      {buttonText}
    </a>
  )
}
