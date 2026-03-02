'use client'

import ImageHandle from '@/components/shared/ImageHandle'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { INotificationProps } from '@/types'
import { buildImagePath } from '@/utils/buildImagePath'
import { AlertCircle, AlertTriangle, Bell, CheckCircle2, Clock } from 'lucide-react'
import { formatRelativeTime, getCategoryColor, getNotificationIcon } from './notification-helpers'

interface NotificationDetailsModalProps {
  notification: INotificationProps | null
  open: boolean
  onClose: () => void
}

export function NotificationDetailsModal({ notification, open, onClose }: NotificationDetailsModalProps) {
  if (!notification) return null

  const getTypeStyles = (type: string) => {
    switch (type) {
      case 'success':
        return {
          icon: CheckCircle2,
          iconColor: 'text-green-600',
          titleColor: 'text-green-900',
          messageBg: 'bg-green-50',
          messageBorder: 'border-green-200'
        }
      case 'warning':
        return {
          icon: AlertTriangle,
          iconColor: 'text-yellow-600',
          titleColor: 'text-yellow-900',
          messageBg: 'bg-yellow-50',
          messageBorder: 'border-yellow-200'
        }
      case 'error':
        return {
          icon: AlertCircle,
          iconColor: 'text-red-600',
          titleColor: 'text-red-900',
          messageBg: 'bg-red-50',
          messageBorder: 'border-red-200'
        }
      default:
        return {
          icon: Bell,
          iconColor: 'text-blue-600',
          titleColor: 'text-blue-900',
          messageBg: 'bg-blue-50',
          messageBorder: 'border-blue-200'
        }
    }
  }

  const typeStyles = getTypeStyles(notification.type)
  const TypeIcon = typeStyles.icon

  // Parse data if it's a string
  let parsedData
  if (notification.data && typeof notification.data === 'string') {
    try {
      parsedData = JSON.parse(notification.data)
    } catch {
      parsedData = undefined
    }
  } else {
    parsedData = notification.data
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl">Notification Details</DialogTitle>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Title with Type Styling */}
          <div className="space-y-2">
            <div className="flex items-start gap-3">
              <TypeIcon className={`mt-1 h-6 w-6 shrink-0 ${typeStyles.iconColor}`} />
              <h3 className={`flex-1 text-xl font-bold ${typeStyles.titleColor}`}>{notification.title}</h3>
            </div>
            <div className="flex flex-wrap items-center gap-2 pl-1 text-sm text-gray-500">
              <Clock className="h-4 w-4" />
              <span>{formatRelativeTime(notification.createdAt)}</span>
              <span className="text-gray-300">•</span>
              <Badge variant="outline" className={getCategoryColor(notification.category)}>
                {notification.category
                  .split('_')
                  .map(word => word.charAt(0).toUpperCase() + word.slice(1))
                  .join(' ')}
              </Badge>
            </div>
          </div>

          {/* Image (if exists) */}
          {notification.imageUrl && (
            <div className="overflow-hidden rounded-lg border shadow-sm">
              <ImageHandle
                imageUrl={buildImagePath(notification.imageUrl)}
                alt={notification.title}
                className="h-auto w-full object-cover"
              />
            </div>
          )}

          {/* Message with Type Styling */}
          {notification.message && (
            <div className={`rounded-lg border p-4 ${typeStyles.messageBg} ${typeStyles.messageBorder}`}>
              <p className="text-sm leading-relaxed text-gray-700">{notification.message}</p>
            </div>
          )}

          {/* Footer */}
          <div className="flex justify-end border-t pt-4">
            <Button onClick={onClose} variant="default">
              Close
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

// Export helper functions for reuse
export { formatRelativeTime, getCategoryColor, getNotificationIcon }
