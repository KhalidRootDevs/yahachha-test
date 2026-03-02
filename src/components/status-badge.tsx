import { Badge } from '@/components/ui/badge'

const statusColors: Record<string, { className: string; text: string }> = {
  active: {
    className: 'bg-green-500 text-white',
    text: 'Active'
  },
  accepted: {
    className: 'bg-green-500 text-white',
    text: 'Accepted'
  },
  approved: {
    className: 'bg-green-500 text-white',
    text: 'Approved'
  },
  pending: {
    className: 'bg-yellow-500 text-white',
    text: 'Pending'
  },
  ongoing: {
    className: 'bg-blue-500 text-white',
    text: 'Ongoing'
  },
  'payment processing': {
    className: 'bg-purple-500 text-white',
    text: 'Payment Processing'
  },
  rejected: {
    className: 'bg-red-500 text-white',
    text: 'Rejected'
  },
  declined: {
    className: 'bg-red-500 text-white',
    text: 'Declined'
  },
  dispute: {
    className: 'bg-amber-500 text-black',
    text: 'Dispute'
  },
  ended: {
    className: 'bg-gray-500 text-white hover:bg-gray-400',
    text: 'Ended'
  },
  deadline_exceeded: {
    className: 'bg-[#E82F2F] hover:bg-[#E82F2F]/80 text-white',
    text: 'Missed Deadline'
  }
}

interface StatusBadgeProps {
  status: string
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const normalizedStatus = status.toLowerCase()
  const colorClass = statusColors[normalizedStatus]?.className
  const statusText = statusColors[normalizedStatus]?.text

  return (
    <Badge className={`${colorClass} rounded-sm px-2 py-1 capitalize transition-all duration-300 hover:text-white`} variant="secondary">
      {statusText}
    </Badge>
  )
}
