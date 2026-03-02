'use client'
import { X } from 'lucide-react' // icon library (npm install lucide-react)
import { useCallback, useEffect, useState } from 'react'

type NotificationItem = {
  id: number
  title: string
  message: string
  duration: number
  onClick?: () => void
}

let addNotificationFn: (notif: Omit<NotificationItem, 'id'>) => void

export function useMessageNotification() {
  return useCallback((title: string, message: string, duration = 4000, onClick?: () => void) => {
    addNotificationFn({ title, message, duration, onClick })
  }, [])
}

export default function MessageNotification() {
  const [notifications, setNotifications] = useState<NotificationItem[]>([])

  useEffect(() => {
    addNotificationFn = notif => {
      setNotifications(prev => [...prev, { id: Date.now(), ...notif }])
    }
  }, [])

  useEffect(() => {
    if (notifications.length > 0) {
      const timers = notifications.map(notif =>
        setTimeout(() => {
          setNotifications(prev => prev.filter(n => n.id !== notif.id))
        }, notif.duration)
      )
      return () => timers.forEach(clearTimeout)
    }
  }, [notifications])

  const closeNotification = (id: number) => {
    setNotifications(prev => prev.filter(n => n.id !== id))
  }

  return (
    <div className="fixed right-5 bottom-5 z-9999 flex w-80 flex-col gap-3">
      {notifications.map(notif => (
        <div
          key={notif.id}
          className="group animate-slideIn relative cursor-pointer overflow-hidden rounded-lg bg-slate-800 p-4 text-white shadow-lg"
          onClick={() => {
            notif.onClick?.()
            closeNotification(notif.id)
          }}
        >
          {/* Close button (appears on hover) */}
          <button
            onClick={e => {
              e.stopPropagation() // Prevent triggering notif click
              closeNotification(notif.id)
            }}
            className="absolute top-2 right-2 rounded-full bg-slate-700 p-1 opacity-0 transition group-hover:opacity-100 hover:bg-slate-600"
          >
            <X size={14} />
          </button>

          <h4 className="mb-1 text-sm font-semibold">{notif.title}</h4>
          <p className="text-xs opacity-80">{notif.message}</p>
        </div>
      ))}

      <style jsx global>{`
        @keyframes slideIn {
          from {
            opacity: 0;
            transform: translateX(120%);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }
        .animate-slideIn {
          animation: slideIn 0.4s ease forwards;
        }
      `}</style>
    </div>
  )
}
