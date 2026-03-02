'use client'
import { Icons } from '@/components/custom/icons'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { DropdownMenuContent, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { useAuth } from '@/hooks/use-auth'
import { useAppDispatch, useAppSelector } from '@/hooks/use-store'
import { buyerAndSellerRoutes, buyerRoutes, sellerRoutes } from '@/routes/routes'
import { api } from '@/store/api'
import { closeDropdown, openDropdown, selectOpenDropdownId } from '@/store/features/dropdowns/dropdownSlice'
import {
  useGetNotificationsQuery,
  useReadAllNotificationMutation,
  useReadNotificationMutation
} from '@/store/features/notification/notificationApi'
import { INotificationProps, IProposalData, notificationCategoryProps, notificationType } from '@/types'
import { useSocketNotificationAndSound } from '@/utils/socket-info/socket-notification-and-sound'
import { DropdownMenu } from '@radix-ui/react-dropdown-menu'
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
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { useInView } from 'react-intersection-observer'
import { NotificationDetailsModal } from './_components/NotificationDetailsModal'
import NotificationSound from './_components/NotificationSound'
import NwTag from './_components/NwTag'

const NOTIFICATION_TAG_INVALIDATION_MAP: Partial<Record<notificationCategoryProps, string[]>> = {
  deadline_exceeded: ['contract'],
  deadline_extension_update: ['contract'],
  waiting_for_payment: ['contract'],
  payment_complete: ['contract'],
  admin_release_payment: ['contract'],
  decline_contract: ['contract'],
  cancel_project: ['contract'],
  accept_contract: ['contract'],
  payment_request: ['contract'],
  payment_release: ['contract'],
  payment_success: ['contract'],
  project_complete_confirmation: ['contract'],
  dispute: ['contract'],
  decline: ['contract'],
  review: ['contract']
}

const NotificationDropdown = () => {
  const dispatch = useAppDispatch()
  const openDropdownId = useAppSelector(selectOpenDropdownId)
  const fetchedNotificationIds = useRef<Set<string>>(new Set())
  const dropdownRef = useRef<HTMLDivElement>(null)
  const [page, setPage] = useState(1)
  const [allNotifications, setAllNotifications] = useState<INotificationProps[]>([])
  const [selectedNotification, setSelectedNotification] = useState<INotificationProps | null>(null)
  const [showDetailsModal, setShowDetailsModal] = useState(false)
  const { user } = useAuth()
  const { data: notificationsData, isLoading, isFetching, refetch } = useGetNotificationsQuery({ page, limit: 10 })
  const [readNotification] = useReadNotificationMutation()
  const [readAllNotification] = useReadAllNotificationMutation()

  const playSound = useSocketNotificationAndSound(refetch)
  const unreadCount = notificationsData?.totalUnread || 0
  const { ref, inView } = useInView({
    threshold: 1,
    triggerOnce: false
  })

  useEffect(() => {
    if (notificationsData?.docs.length > 0) {
      const newItems = notificationsData.docs.filter((n: INotificationProps) => !fetchedNotificationIds.current.has(n.id))
      newItems.forEach((n: INotificationProps) => fetchedNotificationIds.current.add(n.id))

      const tagsToInvalidate = new Set<string>()

      newItems.forEach((n: INotificationProps) => {
        const tags = NOTIFICATION_TAG_INVALIDATION_MAP[n.category]
        if (tags) {
          tags.forEach(tag => tagsToInvalidate.add(tag))
        }
      })

      if (tagsToInvalidate.size > 0) {
        // @ts-ignore
        dispatch(api.util.invalidateTags(Array.from(tagsToInvalidate)))
      }

      if (inView) {
        setAllNotifications(prev => [...prev, ...newItems])
      } else {
        setAllNotifications(prev => [...newItems, ...prev])
      }
    }
  }, [notificationsData])

  useEffect(() => {
    if (inView && !isFetching && notificationsData?.hasNextPage) {
      setPage(prev => prev + 1)
    }
  }, [inView])

  const handleMarkAsRead = (id: string) => {
    setAllNotifications(prev => prev.map(notification => (notification.id === id ? { ...notification, read: true } : notification)))
    readNotification({ id })
      .unwrap()
      .then(() => {
        // Optionally, you can update the local state to reflect the change
        // setIsOpen(false)
      })
      .catch(error => {
        console.error('Failed to mark notification as read:', error)
      })
  }

  const handleMarkAllAsRead = async () => {
    setAllNotifications(prev => prev.map(notification => ({ ...notification, read: true })))
    await readAllNotification({})
  }

  const handleNotificationClick = (notification: INotificationProps, url: string | null) => {
    // Mark as read
    if (!notification.read) {
      handleMarkAsRead(notification.id)
    }

    // If no valid URL, show details modal
    if (!url) {
      setSelectedNotification(notification)
      setShowDetailsModal(true)
      dispatch(closeDropdown())
    }
    // Otherwise, the Link component will handle navigation
  }

  return (
    <div className="sm:relative" ref={dropdownRef}>
      {playSound.playSound && (
        <NotificationSound
          playSound={playSound.playSound}
          setPlaySound={playSound.setPlaySound}
          soundType={playSound.soundType}
          setSoundType={playSound.setSoundType}
        />
      )}

      <DropdownMenu open={openDropdownId === 'notification'} onOpenChange={() => dispatch(closeDropdown())}>
        <DropdownMenuTrigger asChild>
          <div className="relative cursor-pointer p-2" onClick={() => dispatch(openDropdown('notification'))}>
            <Bell className="h-5 w-5" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-xs text-white">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </div>
        </DropdownMenuTrigger>

        <DropdownMenuContent className="relative mr-1 max-h-[calc(100vh-65px)] min-h-[40svh] w-80 overflow-y-auto rounded-lg p-0 sm:max-h-[calc(100vh-300px)]">
          <div className="sticky top-0 z-10 flex items-center justify-between border-b border-gray-200 bg-white p-4">
            <div className="flex items-center gap-2">
              <Bell className="h-5 w-5" />
              <h3 className="font-semibold text-gray-900">Notifications</h3>
            </div>
            {unreadCount > 0 && (
              <Button
                variant="default"
                size="sm"
                className="cursor-pointer border-none bg-transparent text-sm text-blue-500 shadow-none hover:bg-transparent hover:text-blue-600"
                onClick={handleMarkAllAsRead}
              >
                Mark all as read
              </Button>
            )}
          </div>

          <div className="p-2">
            {isLoading ? (
              <div className="space-y-1">
                {Array.from({ length: 10 }).map((_, index) => (
                  <NotificationShimmer key={index} />
                ))}
              </div>
            ) : allNotifications.length > 0 ? (
              <div className="space-y-2">
                {allNotifications.map((notification, index) => {
                  let data: IProposalData | undefined

                  if (notification.data && typeof notification.data === 'string') {
                    try {
                      data = JSON.parse(notification.data) as IProposalData
                    } catch {
                      data = undefined
                    }
                  } else {
                    data = notification.data as IProposalData | undefined
                  }

                  const url = redirectToUrl(notification.category, data, user?.user?.role?.name)

                  return url !== false ? (
                    <Link
                      href={url || ''}
                      key={index}
                      onClick={() => {
                        handleNotificationClick(notification, url)
                        dispatch(closeDropdown())
                      }}
                      className="block"
                    >
                      <NotificationItem notification={notification} onMarkAsRead={handleMarkAsRead} />
                    </Link>
                  ) : (
                    <div key={index} onClick={() => handleNotificationClick(notification, null)} className="cursor-pointer">
                      <NotificationItem notification={notification} onMarkAsRead={handleMarkAsRead} />
                    </div>
                  )
                })}

                <div className={`relative ${!notificationsData?.hasNextPage && 'hidden'}`}>
                  <div ref={ref} className="h-5" />
                  {(isFetching || isLoading) && (
                    <div className="absolute inset-0 mt-4 flex items-center justify-center">
                      <Bell className="text-primary animate-bounce" />
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="py-8 text-center text-gray-500">
                <Bell className="mx-auto mb-2 h-8 w-8 text-gray-300" />
                <p>No notifications available</p>
              </div>
            )}
          </div>
        </DropdownMenuContent>
      </DropdownMenu>
      {/* Notification Details Modal */}
      <NotificationDetailsModal
        notification={selectedNotification}
        open={showDetailsModal}
        onClose={() => {
          setShowDetailsModal(false)
          setSelectedNotification(null)
        }}
      />
    </div>
  )
}

export default NotificationDropdown

const NotificationItem = ({ notification, onMarkAsRead }: { notification: INotificationProps; onMarkAsRead: (id: string) => void }) => {
  const styling = getTypeBasedStyling(notification.type, notification.read)

  const handleClick = () => {
    if (!notification.read) {
      onMarkAsRead(notification.id)
    }
  }

  return (
    <div className={`relative flex cursor-pointer items-start gap-3 rounded-lg p-3 ${styling.container}`} onClick={handleClick}>
      <div className="mt-0.5 shrink-0">{getNotificationIcon(notification.category)}</div>

      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 space-y-2">
            <div className="space-y-2">
              <p className={`text-sm leading-tight font-semibold ${styling.titleColor}`}>{notification.title}</p>
              {notification.message && (
                <p className={`mb-7 line-clamp-2 text-xs leading-relaxed ${styling.messageColor}`}>{notification.message}</p>
              )}
            </div>

            <div className="absolute bottom-2.5 flex items-center gap-2">
              <span className="text-xs font-medium text-gray-500">{formatRelativeTime(notification.createdAt)}</span>
              <span className="h-1.5 w-1.5 rounded-full bg-black text-transparent">•</span>
              <Badge
                variant="outline"
                className={`text-xs font-medium ${(notification.category === 'waiting_for_payment' || notification.category === 'admin_release_payment' || notification.category === 'project_complete_confirmation') && 'text-[10px]!'} ${getCategoryColor(notification.category)}`}
              >
                {notification.category === 'project_complete_confirmation'
                  ? 'Project Complete'
                  : notification.category === 'deadline_extension_update'
                    ? 'Deadline Update'
                    : notification.category
                        .split('_')
                        .map(word => word?.charAt?.(0).toUpperCase() + word.slice(1))
                        .join(' ')}
              </Badge>
            </div>
          </div>

          {!notification.read && (
            <div className="mt-1 shrink-0">
              <NwTag />
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

const NotificationShimmer = () => (
  <div className="flex animate-pulse items-start gap-2 rounded-lg p-2 sm:gap-3 sm:p-3">
    <div className="mt-0.5 shrink-0 sm:mt-1">
      <div className="h-4 w-4 rounded bg-gray-300"></div>
    </div>
    <div className="min-w-0 flex-1">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <div className="mb-2 h-4 w-3/4 rounded bg-gray-300"></div>
          <div className="mb-2 h-3 w-full rounded bg-gray-200"></div>
          <div className="mt-1 flex items-center gap-1 sm:mt-2 sm:gap-2">
            <div className="h-3 w-12 rounded bg-gray-200"></div>
            <div className="h-3 w-16 rounded bg-gray-200"></div>
          </div>
        </div>
        <div className="mt-1 shrink-0">
          <div className="h-2 w-2 rounded-full bg-gray-300"></div>
        </div>
      </div>
    </div>
  </div>
)

// Function to format the date into a human-readable relative time
// use in a blog page
export const formatRelativeTime = (dateString: string): string => {
  const now = new Date()
  const date = new Date(dateString) // Convert string to Date object

  const diffInMilliseconds = now.getTime() - date.getTime()

  const seconds = Math.floor(diffInMilliseconds / 1000)
  const minutes = Math.floor(seconds / 60)
  const hours = Math.floor(minutes / 60)
  const days = Math.floor(hours / 24)
  const months = Math.floor(days / 30) // Approximate months
  const years = Math.floor(days / 365) // Approximate years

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

const getTypeBasedStyling = (type: notificationType, read: boolean) => {
  const baseStyles = 'transition-all duration-200 ease-in-out'

  switch (type) {
    case 'success':
      return {
        container: `border ${baseStyles}  ${read ? 'bg-white border-black/80' : 'bg-[#02958A0F] border-[#02958a3d]'}`,
        unreadDot: '',
        titleColor: 'text-muted',
        messageColor: 'text-[#3F3F46]'
      }
    case 'warning':
      return {
        container: `border ${baseStyles}  ${read ? 'bg-white border-[#00000042]' : 'bg-[#02958A0F] border-[#02958a3d]'}`,
        unreadDot: '',
        titleColor: 'text-muted',
        messageColor: 'text-[#3F3F46]'
      }
    case 'error':
      return {
        container: `border ${baseStyles}  ${read ? 'bg-white border-[#00000042]' : 'bg-[#02958A0F] border-[#02958a3d]'}`,
        unreadDot: '',
        titleColor: 'text-muted',
        messageColor: 'text-[#3F3F46]'
      }
    default:
      return {
        container: `border ${baseStyles}  ${read ? 'bg-white border-[#00000042]' : 'bg-[#02958A0F] border-[#02958a3d]'}`,
        unreadDot: '',
        titleColor: 'text-muted',
        messageColor: 'text-[#3F3F46]'
      }
  }
}

const getNotificationIcon = (type: notificationCategoryProps) => {
  switch (type) {
    case 'subscription':
      return <Crown className="text-muted h-5 w-5" />
    case 'boost':
      return <Crown className="text-muted h-5 w-5" />
    case 'connect':
      return <Coins className="text-muted h-5 w-5" />
    case 'waiting_for_payment':
      return <CreditCard className="text-muted h-5 w-5" />
    case 'payment_complete':
      return <CheckCircle className="text-muted h-5 w-5" />
    case 'system':
    case 'admin_release_payment':
      return <Shield className="text-muted h-5 w-5" />
    case 'proposal':
      return <MessageSquare className="text-muted h-5 w-5" />
    case 'decline':
    case 'cancel_project':
    case 'decline_contract':
      return <XCircle className="h-5 w-5 text-red-400" />
    case 'accept_contract':
      return <UserCheck className="text-muted h-5 w-5" />
    case 'payment_request':
      return <Icons.cash className="text-muted h-5 w-5" />
    case 'payment_release':
      return <Icons.cash className="text-muted h-5 w-5" />
    case 'invite':
      return <Mail className="text-muted h-5 w-5" />
    case 'hire':
      return <User className="text-muted h-5 w-5" />
    case 'payment_success':
      return <CheckCircle className="text-muted h-5 w-5" />
    case 'bid':
      return <CreditCard className="text-muted h-5 w-5" />
    case 'withdrawal':
      return <ArrowDownCircle className="text-muted h-5 w-5" />
    case 'project_complete_confirmation':
      return <CheckCircle className="text-muted h-5 w-5" />
    case 'job_alert':
      return <CircleAlert className="text-muted h-5 w-5" />
    case 'shortlist_alert':
      return <UsersRound className="text-muted h-5 w-5" />
    case 'seller_flagged':
      return <Bell className="text-muted h-5 w-5" />
    default:
      return <Bell className="text-muted h-5 w-5" />
  }
}

const getCategoryColor = (category: notificationCategoryProps) => {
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

const redirectToUrl = (
  category: notificationCategoryProps,
  data?: IProposalData | undefined,
  userRole?: 'buyer' | 'seller' | 'no-user'
) => {
  switch (category) {
    case 'subscription':
      return false
    case 'boost':
      return false
    case 'connect':
      return null
    case 'waiting_for_payment':
      return buyerRoutes.contractDetails(data?.contractId || '', category)
    case 'deadline_exceeded':
      if (userRole === 'buyer') {
        return buyerRoutes.contractDetails(data?.contractId || '', category)
      } else if (userRole === 'seller') {
        return sellerRoutes.inProgressJob(data?.contractId || '')
      } else {
        return false
      }
    case 'deadline_extension_update':
      if (userRole === 'buyer') {
        return buyerRoutes.contractDetails(data?.contractId || '', category)
      } else if (userRole === 'seller') {
        return sellerRoutes.inProgressJob(data?.contractId || '')
      } else {
        return false
      }
    case 'payment_complete':
      return false
    case 'system':
      return false
    case 'admin_release_payment':
      if (userRole === 'buyer') {
        return buyerRoutes.contractDetails(data?.contractId || '', 'release-payment')
      } else if (userRole === 'seller') {
        return sellerRoutes.inProgressJob(data?.contractId || '')
      } else {
        return false
      }
    case 'proposal':
      if (userRole === 'buyer') {
        return buyerRoutes.proposalView(data?.proposalId || '')
      } else if (userRole === 'seller') {
        return false
      } else {
        return false
      }
    case 'decline':
    case 'cancel_project':
    case 'decline_contract':
      if (userRole === 'buyer') {
        return buyerRoutes.contractDetails(data?.contractId || '', category)
      } else if (userRole === 'seller') {
        return sellerRoutes.contract(data?.contractId || '')
      } else {
        return false
      }
    case 'accept_contract':
      return false
    case 'payment_request':
      return buyerRoutes.contractDetails(data?.contractId || '', category)
    case 'payment_release':
      return sellerRoutes.inProgressJob(data?.contractId || '')
    case 'invite':
    case 'job_alert':
      return data?.projectId ? sellerRoutes.invitation(data.projectId) : ''
    case 'shortlist_alert':
      if (data?.proposalId) {
        return sellerRoutes.proposalDetails(data?.proposalId || '')
      }
      return false

    case 'hire':
      return sellerRoutes.contract(data?.contractId || '')
    case 'payment_success':
    case 'dispute':
      if (userRole === 'buyer') {
        return buyerRoutes.contractDetails(data?.contractId || '', category)
      } else if (userRole === 'seller') {
        return sellerRoutes.inProgressJob(data?.contractId || '')
      } else {
        return false
      }
    case 'bid':
      return false
    case 'kyc_rejected':
    case 'kyc_approved':
      if (userRole === 'buyer') {
        return buyerAndSellerRoutes.setting(userRole as any, 'active=profile-verification')
      } else if (userRole === 'seller') {
        return buyerAndSellerRoutes.setting(userRole as any, 'active=kyc-verification')
      } else {
        return false
      }
    case 'project_complete_confirmation':
    case 'review':
      if (userRole === 'buyer') {
        return buyerRoutes.contractDetails(data?.contractId || '', category)
      } else if (userRole === 'seller') {
        return sellerRoutes.completed(data?.contractId || '')
      } else {
        return false
      }
    case 'withdrawal':
      return sellerRoutes.settings('active=withdraw')
    case 'project_published':
      return buyerRoutes.jobPost('t=all-job&ac=publish')
    case 'project_denied':
      return buyerRoutes.jobPostDetails(`${data?.projectId}`, `active=post`)
    case 'seller_flagged':
      return sellerRoutes.profileInfo()
    default:
      return false
  }
}
