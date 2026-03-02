// hooks/socketConnectApi.ts
'use client'
import { useMessageNotification } from '@/components/layout/notification/_components/MessageNotification'
import { useAuth } from '@/hooks/use-auth'
import socket from '@/utils/socket-info/socket'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'

export function useSocketNotificationAndSound(refetch: () => void = () => {}) {
  const [playSound, setPlaySound] = useState(false)
  const [soundType, setSoundType] = useState<'notifimation' | 'message' | ''>('')
  const { user } = useAuth()
  const pathname = usePathname()
  const pathnameMatch = pathname.startsWith('/chat')
  const notify = useMessageNotification()

  useEffect(() => {
    const handleRevalidate = (data: string) => {
      if (data === 'notification') {
        refetch()
        setPlaySound(true) // Set playSound to true to trigger sound
        setSoundType('notifimation')
      }
    }

    socket.on('revalidate', handleRevalidate)
    socket.on('global_message', messageData => {
      if (!pathnameMatch) {
        setSoundType('message')
        setPlaySound(true)
      }
    })
    socket.on('newChat', messageData => {
      if (!pathnameMatch) {
        setSoundType('message')
        setPlaySound(true)
      }
    })

    return () => {
      socket.off('revalidate', handleRevalidate)
      socket.off('global_message')
      socket.off('newChat')
      socket.disconnect()
    }
  }, [])

  return { playSound, setPlaySound, soundType, setSoundType }
}
