'use client'

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import type { IMessage, IUser } from '@/types'
import { buildImagePath } from '@/utils/buildImagePath'
import { Check, CheckCheck, FileText, X } from 'lucide-react'
import { useCallback, useState } from 'react'
import { VideoPlayer } from './video-player'

interface MessageItemProps {
  message: IMessage
  isCurrentUser: boolean
  isLastReadMessage: boolean
  otherUsers: IUser[]
  showTimestamp: boolean
  isGroupChat: boolean
}

export default function MessageItem({
  message,
  isCurrentUser,
  isLastReadMessage,
  otherUsers,
  showTimestamp,
  isGroupChat
}: MessageItemProps) {
  const [previewImage, setPreviewImage] = useState<string | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)

  const seenByUsers = message.seens?.filter(seen => otherUsers.some(user => user.id === seen.id)) || []
  const isReadByAnyOtherUser = seenByUsers.length > 0

  const openImagePreview = useCallback((imageUrl: string) => {
    setPreviewImage(imageUrl)
    setIsModalOpen(true)
  }, [])

  const closeImagePreview = useCallback(() => {
    setIsModalOpen(false)
    setPreviewImage(null)
  }, [])

  const renderFilePreview = useCallback(
    (file: any) => {
      const fileType = file.type?.split('/')[0] || 'application'
      const fileName = file.name || 'file'
      const fileUrl = buildImagePath(file.url) || (file instanceof Blob || file instanceof File ? URL.createObjectURL(file) : '')

      switch (fileType) {
        case 'image':
          return (
            <div className="mt-2 max-w-62.5 overflow-hidden rounded-lg">
              <img
                src={fileUrl || '/placeholder.svg'}
                alt={fileName}
                className="max-h-50 w-auto cursor-pointer rounded-lg object-cover transition-opacity hover:opacity-90"
                onClick={() => openImagePreview(fileUrl)}
                loading="lazy"
              />
            </div>
          )
        case 'video':
          return (
            <div className="mt-2 max-w-75">
              <VideoPlayer fileUrl={fileUrl} />
            </div>
          )
        default:
          return (
            <div className="mt-2 flex items-center gap-3 rounded-lg border border-gray-200 bg-gray-50 p-3 shadow-sm transition-colors hover:bg-gray-100">
              <div className="flex h-10 w-10 items-center justify-center rounded-md bg-blue-100">
                <FileText className="h-6 w-6 text-blue-500" />
              </div>
              <div className="flex min-w-0 flex-1 flex-col">
                <span className="truncate text-sm font-medium text-gray-800">{fileName}</span>
                <span className="text-xs text-gray-500">{file.size ? `${(file.size / 1024).toFixed(1)} KB` : 'Document'}</span>
                <a
                  href={fileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  download={fileName}
                  className="mt-1 text-xs text-blue-600 hover:underline"
                >
                  Download
                </a>
              </div>
            </div>
          )
      }
    },
    [openImagePreview]
  )

  // const formatTime = useCallback((dateString: string) => {
  //   const date = new Date(dateString)
  //   const now = new Date()
  //   const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60)

  //   if (diffInHours < 24) {
  //     return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  //   } else if (diffInHours < 24 * 7) {
  //     return date.toLocaleDateString([], { weekday: 'short', hour: '2-digit', minute: '2-digit' })
  //   } else {
  //     return date.toLocaleDateString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
  //   }
  // }, [])

  const formatTime = useCallback((dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    })
  }, [])

  return (
    <div className="animate-in fade-in-0 slide-in-from-bottom-2 mb-4 duration-300">
      {/* Image Preview Modal */}
      {isModalOpen && previewImage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4" onClick={closeImagePreview}>
          <div className="relative max-h-full max-w-full" onClick={e => e.stopPropagation()}>
            <img src={previewImage || '/placeholder.svg'} alt="Preview" className="max-h-[90vh] max-w-full rounded-lg object-contain" />
            <button
              onClick={closeImagePreview}
              className="absolute top-2 right-2 rounded-full bg-black/50 p-2 text-white transition-colors hover:bg-black/70"
            >
              <X className="h-6 w-6" />
            </button>
          </div>
        </div>
      )}

      {/* Timestamp */}
      {showTimestamp && <div className="text-muted-foreground mb-3 text-center text-xs">{formatTime(message.createdAt)}</div>}

      <div className={`flex ${isCurrentUser ? 'justify-end' : 'justify-start'}`}>
        <div className={`flex gap-2 ${isCurrentUser ? 'flex-row-reverse' : 'flex-row'} relative max-w-[85%]`}>
          {/* Avatar for other users */}
          {!isCurrentUser && (
            <Avatar className="h-8 w-8 shrink-0">
              <AvatarImage
                src={message.author?.avatar ? buildImagePath(message.author.avatar) : '/placeholder.svg?height=32&width=32'}
                alt={message.author?.name || 'User'}
              />
              <AvatarFallback className="text-xs">{message.author?.name?.charAt(0).toUpperCase() || 'U'}</AvatarFallback>
            </Avatar>
          )}

          <div className="flex flex-col">
            {/* Author name for group chats */}
            {isGroupChat && !isCurrentUser && <p className="mb-1 text-xs font-medium text-gray-500">{message.author?.name}</p>}

            {/* Message bubble */}
            <div
              className={`w-fit rounded-2xl p-3 shadow-sm ${
                isCurrentUser ? 'bg-primary text-primary-foreground rounded-tr-md' : 'rounded-tl-md border border-gray-200 bg-white'
              }`}
            >
              {/* Text message */}
              {message.message && <p className="text-sm leading-relaxed wrap-break-word whitespace-pre-wrap">{message.message}</p>}

              {/* File attachments */}
              {message.attachments && message.attachments.length > 0 && (
                <div className="mt-2 space-y-2">
                  {message.attachments.map((file, index) => (
                    <div key={index}>{renderFilePreview(file)}</div>
                  ))}
                </div>
              )}
            </div>

            {/* Message status and read receipts */}
            <div className={`mt-1 flex items-center gap-1 ${isCurrentUser ? 'justify-end' : 'justify-start'}`}>
              {isCurrentUser && (
                <div className="flex items-center gap-1">
                  {isReadByAnyOtherUser ? (
                    <>
                      <CheckCheck className="h-3 w-3 text-blue-500" />
                      {isLastReadMessage && (
                        <div className="ml-1 flex -space-x-1">
                          {seenByUsers.slice(0, 3).map(user => (
                            <Avatar key={user.id} className="h-4 w-4 border border-white">
                              <AvatarImage
                                src={user.avatar ? buildImagePath(user.avatar) : '/placeholder.svg?height=16&width=16'}
                                alt={`Read by ${user.name}`}
                              />
                              <AvatarFallback className="text-[8px]">{user.name?.charAt(0).toUpperCase() || 'U'}</AvatarFallback>
                            </Avatar>
                          ))}
                          {seenByUsers.length > 3 && (
                            <div className="flex h-4 w-4 items-center justify-center rounded-full border border-white bg-gray-300">
                              <span className="text-[8px] text-gray-600">+{seenByUsers.length - 3}</span>
                            </div>
                          )}
                        </div>
                      )}
                    </>
                  ) : (
                    <Check className="h-3 w-3 text-gray-400" />
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
