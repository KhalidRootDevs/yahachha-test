import { Icons } from '@/components/custom/icons'
import { notificationCategoryProps } from '@/types'
import {
  ArrowDownCircle,
  Bell,
  CheckCircle,
  CircleAlert,
  Coins,
  CreditCard,
  Crown,
  Mail,
  MessageSquare,
  Shield,
  User,
  UserCheck,
  UsersRound,
  XCircle
} from 'lucide-react'

export const formatRelativeTime = (dateString: string): string => {
  const now = new Date()
  const date = new Date(dateString)

  const diffInMilliseconds = now.getTime() - date.getTime()
  const seconds = Math.floor(diffInMilliseconds / 1000)
  const minutes = Math.floor(seconds / 60)
  const hours = Math.floor(minutes / 60)
  const days = Math.floor(hours / 24)
  const months = Math.floor(days / 30)
  const years = Math.floor(days / 365)

  if (seconds < 60) {
    return `just now`
  } else if (minutes < 60) {
    return `${minutes} minute${minutes !== 1 ? 's' : ''} ago`
  } else if (hours < 24) {
    return `${hours} hour${hours !== 1 ? 's' : ''} ago`
  } else if (days < 30) {
    return `${days} day${days !== 1 ? 's' : ''} ago`
  } else if (months < 12) {
    return `${months} month${months !== 1 ? 's' : ''} ago`
  } else {
    return `${years} year${years !== 1 ? 's' : ''} ago`
  }
}

export const getNotificationIcon = (type: notificationCategoryProps) => {
  const iconClass = 'text-muted h-5 w-5'

  switch (type) {
    case 'subscription':
      return <Crown className={iconClass} />
    case 'boost':
      return <Crown className={iconClass} />
    case 'connect':
      return <Coins className={iconClass} />
    case 'waiting_for_payment':
      return <CreditCard className={iconClass} />
    case 'payment_complete':
      return <CheckCircle className={iconClass} />
    case 'system':
    case 'admin_release_payment':
      return <Shield className={iconClass} />
    case 'proposal':
      return <MessageSquare className={iconClass} />
    case 'decline':
    case 'cancel_project':
    case 'decline_contract':
      return <XCircle className="h-5 w-5 text-red-400" />
    case 'accept_contract':
      return <UserCheck className={iconClass} />
    case 'payment_request':
      return <Icons.cash className={iconClass} />
    case 'payment_release':
      return <Icons.cash className={iconClass} />
    case 'invite':
      return <Mail className={iconClass} />
    case 'hire':
      return <User className={iconClass} />
    case 'payment_success':
      return <CheckCircle className={iconClass} />
    case 'bid':
      return <CreditCard className={iconClass} />
    case 'withdrawal':
      return <ArrowDownCircle className={iconClass} />
    case 'project_complete_confirmation':
      return <CheckCircle className={iconClass} />
    case 'job_alert':
      return <CircleAlert className={iconClass} />
    case 'shortlist_alert':
      return <UsersRound className={iconClass} />
    case 'seller_flagged':
      return <Bell className={iconClass} />
    default:
      return <Bell className={iconClass} />
  }
}

export const getCategoryColor = (category: notificationCategoryProps) => {
  switch (category) {
    case 'subscription':
      return 'bg-purple-100 text-purple-700'
    case 'boost':
      return 'bg-green-100 text-green-700'
    case 'connect':
      return 'bg-yellow-100 text-yellow-700'
    case 'waiting_for_payment':
      return 'bg-blue-100 text-blue-700'
    case 'payment_complete':
      return 'bg-green-100 text-green-700'
    case 'system':
    case 'admin_release_payment':
      return 'bg-green-100 text-gray-700'
    case 'proposal':
      return 'bg-blue-100 text-blue-700'
    case 'decline':
    case 'cancel_project':
    case 'decline_contract':
      return 'bg-red-100 text-red-700'
    case 'accept_contract':
      return 'bg-blue-100 text-blue-700'
    case 'payment_request':
      return 'bg-blue-100 text-blue-700'
    case 'payment_release':
      return 'bg-green-100 text-green-700'
    case 'invite':
      return 'bg-purple-100 text-purple-700'
    case 'hire':
      return 'bg-green-100 text-green-700'
    case 'payment_success':
      return 'bg-blue-100 text-blue-700'
    case 'bid':
      return 'bg-green-100 text-gray-700'
    case 'withdrawal':
      return 'bg-blue-100 text-blue-700'
    case 'project_complete_confirmation':
      return 'bg-green-100 text-green-700'
    default:
      return 'bg-gray-100 text-gray-700'
  }
}
