'use client'

import { Badge } from '@/components/ui/badge'

type PaymentTypeProps = {
  type: string | undefined | null
}

export function PaymentTypeDisplay({ type }: PaymentTypeProps) {
  const paymentType = type?.toLowerCase() || 'hourly'

  let displayText = 'Hourly'
  let badgeColor = 'bg-blue-500'

  switch (paymentType) {
    case 'projectbased':
      displayText = 'Project Based'
      badgeColor = 'bg-purple-500 hover:text-black'
      break
    case 'milestonebased':
      displayText = 'Milestone Based'
      badgeColor = 'bg-primary'
      break
    case 'hourly':
    default:
      displayText = 'Hourly'
      badgeColor = 'bg-blue-500'
      break
  }

  return <Badge className={`${badgeColor} text-white`}>{displayText}</Badge>
}
