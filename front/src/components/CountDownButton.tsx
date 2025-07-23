import { useState, useEffect } from 'react'
import dayjs from 'dayjs'

type CounterProps = {
  auctionDate: string
  status: 'scheduled' | 'active' | 'closed'
  auctionId: number
}

export default function CountDownButton({ auctionDate, status, auctionId }: CounterProps) {
  const [remaining, setRemaining] = useState<number>(dayjs(auctionDate).diff(dayjs(), 'second'))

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
  const isLive = !isBeforeStart && status === 'active'
  const isEnded = status === 'closed'

  const buttonStyle = isLive
    ? 'bg-orange-500 hover:bg-orange-600 text-white'
    : isEnded
    ? 'bg-gray-300 text-white cursor-not-allowed'
    : 'bg-gray-300 text-white'

  const buttonText = isEnded
    ? '종료'
    : isBeforeStart
    ? `경매 시작 ${formatTime(remaining)}`
    : '라이브 입장'

  return (
    <a
      href={isLive ? `/live/${auctionId}` : undefined}
      className={`block text-center px-4 py-2 rounded-full text-base font-semibold transition-colors mt-3 ${buttonStyle}`}
      onClick={(e) => {
        if (!isLive) e.preventDefault()
      }}
    >
      {buttonText}
    </a>
  )
}
