'use client'

import socket from '@/utils/socket-info/socket'
import moment from 'moment-timezone'
import { useEffect, useRef } from 'react'
interface ViewTrackerProps {
  page: number
  indexInPage: number
  itemId: string
  userId?: string
  target: 'seller' | 'project'
}

export default function useViewTracker(ref: React.RefObject<HTMLElement>, { page, indexInPage, itemId, userId, target }: ViewTrackerProps) {
  const sentRef = useRef(false)
  useEffect(() => {
    if (!ref.current) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          socket.emit('boost_analytics', {
            target: target,
            action: 'view',
            id: itemId,
            date: moment().format('YYYY-MM-DDTHH:mm:ss.SSS') + 'Z'
          })
          sentRef.current = true
        }
      },
      { threshold: 0.5 }
    )

    observer.observe(ref.current)

    return () => observer.disconnect()
  }, [ref, itemId, page, indexInPage, userId, target])
}
