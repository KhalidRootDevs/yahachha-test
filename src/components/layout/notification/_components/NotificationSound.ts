import { useEffect } from 'react'

const NotificationSound = ({
  playSound,
  setPlaySound,
  soundType,
  setSoundType
}: {
  playSound: boolean
  setPlaySound: any
  soundType: 'notifimation' | 'message' | ''
  setSoundType: any
}) => {
  const notifimationSound = new Audio('/notifimation/sounds/notification.mp3')
  const messageSound = new Audio('/notifimation/sounds/message.mp3')

  useEffect(() => {
    if (playSound) {
      if (soundType === 'notifimation') {
        notifimationSound.play()
      }
      if (soundType === 'message') {
        messageSound.play()
      }
      setPlaySound(false)
      setSoundType('')
    }
  }, [playSound])

  return null
}

export default NotificationSound
