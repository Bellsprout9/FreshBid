import dayjs from 'dayjs'

type AuctionStatus = 'scheduled' | 'active' | 'closed'

type LiveStatusBadgeProps = {
  liveStatus?: string
  startDate: string
  endDate: string
}

export default function LiveStatusBadge({ liveStatus, startDate, endDate }: LiveStatusBadgeProps) {
  const now = dayjs()
  const start = dayjs(startDate)
  const end = dayjs(endDate)

  // liveStatus가 있으면 서버 상태 사용, 없으면 시간 기준 계산 (fallback)
  const status: AuctionStatus = liveStatus
    ? liveStatus.toLowerCase() === 'scheduled'
      ? 'scheduled'
      : liveStatus.toLowerCase() === 'in_progress'
      ? 'active'
      : liveStatus.toLowerCase() === 'ended'
      ? 'closed'
      : 'closed'
    : now.isBefore(start)
    ? 'scheduled'
    : now.isAfter(end)
    ? 'closed'
    : 'active'

  const statusLabel = {
    scheduled: '예정',
    active: '진행중',
    closed: '완료'
  }[status]

  const statusColor = {
    scheduled: 'bg-gray-400',
    active: 'bg-red-500',
    closed: 'bg-green-500'
  }[status]

  return (
    <span className={`px-2 py-0.5 text-xs font-medium text-white rounded-full ${statusColor}`}>
      {statusLabel}
    </span>
  )
}