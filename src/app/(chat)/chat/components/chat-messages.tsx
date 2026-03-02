'use client'

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Textarea } from '@/components/ui/textarea'

import { useIsMobile } from '@/hooks/use-mobile'
import type { RootState } from '@/store'
import { useLazyGetMessagesQuery, useLazyGetMoreMessagesQuery, useSendMessageMutation } from '@/store/features/chat/chatApi'
import { setError, setLoading } from '@/store/features/chat/messageReducer'
import type { IChat } from '@/types'
import { buildImagePath } from '@/utils/buildImagePath'
import { maskNepaliPhoneNumbers } from '@/utils/maskPhoneNumbers'
import socket from '@/utils/socket-info/socket'
import { formatDistanceToNow } from 'date-fns'
import { ArrowLeft, ChevronDown, File, ImageIcon, Loader2, Paperclip, Send, Video, X } from 'lucide-react'
import Link from 'next/link'
import type React from 'react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import toast from 'react-hot-toast'
import { useDispatch, useSelector } from 'react-redux'
import MessageItem from './message-item'
import MessageSkeleton from './message-skeleton'

interface ChatMessagesProps {
  chatId: string
  selectedChat: IChat | null
  onBackToList: () => void
}

interface AttachedFile {
  file: File
  preview?: string
  type: 'image' | 'video' | 'document'
  id: string
}

export default function ChatMessages({ chatId, selectedChat, onBackToList }: ChatMessagesProps) {
  const dispatch = useDispatch()

  // Local state
  const [message, setMessage] = useState('')
  const [attachedFiles, setAttachedFiles] = useState<AttachedFile[]>([])
  const [modalOpen, setModalOpen] = useState(false)
  const [modalMessage, setModalMessage] = useState('')
  const [isAtBottom, setIsAtBottom] = useState(true)
  const [showScrollToBottom, setShowScrollToBottom] = useState(false)
  const [autoScroll, setAutoScroll] = useState(true)
  const [shouldScrollToBottom, setShouldScrollToBottom] = useState(false)

  // API hooks
  const [getMessages, { isLoading: isInitialLoading }] = useLazyGetMessagesQuery()
  const [getMoreMessages, { isLoading: isLoadingMore, isFetching }] = useLazyGetMoreMessagesQuery()
  const [sendMessage, { isLoading: isSending }] = useSendMessageMutation()

  // Redux state
  const { messages, pagination, isLoading, error } = useSelector((state: RootState) => state.messageStore)
  const currentUser = useSelector((state: RootState) => state.auth.user)

  // Refs
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const viewportRef = useRef<HTMLDivElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const prevChatIdRef = useRef<string>('')
  const prevMessagesLengthRef = useRef(0)
  const socketInitializedRef = useRef(false)
  const lastScrollTopRef = useRef(0)
  const isUserScrollingRef = useRef(false)
  const scrollTimeoutRef = useRef<NodeJS.Timeout>(null)
  const initialLoadRef = useRef(false)

  const isMobile = useIsMobile()

  // Memoize other users to prevent recalculation
  const otherUsers = useMemo(() => {
    if (!selectedChat) return []

    return Array.isArray(selectedChat.members)
      ? selectedChat.members.filter((member: any) => member.id !== currentUser?.userId)
      : selectedChat.creator
        ? [selectedChat.creator]
        : []
  }, [selectedChat, currentUser?.userId])

  // Memoize display name
  const displayName = useMemo(() => {
    return otherUsers.length === 1 ? otherUsers[0]?.name || 'Unknown User' : otherUsers.map((u: any) => u.name).join(', ') || 'Preview'
  }, [otherUsers])

  // Smooth scroll to bottom function
  const scrollToBottom = useCallback((behavior: ScrollBehavior = 'smooth') => {
    if (messagesEndRef.current && viewportRef.current) {
      // Use scrollIntoView for better cross-browser compatibility
      messagesEndRef.current.scrollIntoView({
        behavior,
        block: 'end',
        inline: 'nearest'
      })

      // Fallback: directly set scroll position
      setTimeout(() => {
        if (viewportRef.current) {
          viewportRef.current.scrollTop = viewportRef.current.scrollHeight
        }
      }, 50)
    }
  }, [])

  // Check if user is at bottom of chat
  const checkIfAtBottom = useCallback(() => {
    if (!viewportRef.current) return false

    const { scrollTop, scrollHeight, clientHeight } = viewportRef.current
    const threshold = 100 // pixels from bottom
    const atBottom = scrollHeight - scrollTop - clientHeight < threshold

    setIsAtBottom(atBottom)
    setShowScrollToBottom(!atBottom && messages.length > 0)

    return atBottom
  }, [messages.length])

  // Load messages when chat changes
  useEffect(() => {
    if (!chatId || chatId === prevChatIdRef.current) return

    prevChatIdRef.current = chatId
    prevMessagesLengthRef.current = 0
    initialLoadRef.current = false
    dispatch(setLoading(true))
    setAutoScroll(true)
    setShouldScrollToBottom(false)

    getMessages({ chatId, page: 1 })
      .unwrap()
      .then(() => {
        dispatch(setLoading(false))
        initialLoadRef.current = true
        // Scroll to bottom immediately for new chat
        setShouldScrollToBottom(true)
      })
      .catch(error => {
        dispatch(setError('Failed to load messages'))
        toast('Failed to load messages. Please try again.')
      })

    // Cleanup on chat change
    return () => {
      if (socket.connected) {
        socket.emit('entry', { entry: false, room: chatId })
      }
    }
  }, [chatId, getMessages, dispatch, toast])

  // Handle initial scroll to bottom after messages load
  useEffect(() => {
    if (shouldScrollToBottom && messages.length > 0 && !isInitialLoading) {
      setTimeout(() => {
        scrollToBottom('auto')
        setShouldScrollToBottom(false)
      }, 100)
    }
  }, [shouldScrollToBottom, messages.length, isInitialLoading, scrollToBottom])

  // Initialize socket connection once
  useEffect(() => {
    if (!chatId || socketInitializedRef.current) return

    socketInitializedRef.current = true

    const handleMessage = (newMessage: any) => {
      // Auto-scroll only if user was at bottom or sent the message
      const wasAtBottom = checkIfAtBottom()
      const isOwnMessage = newMessage.authorId === currentUser?.userId

      if (wasAtBottom || isOwnMessage) {
        setTimeout(() => scrollToBottom('smooth'), 100)
      }
    }

    const handleError = (error: any) => {
      console.error('Socket error:', error)
      toast('Lost connection to chat server.')
    }

    // Connect socket if not connected
    if (!socket.connected) {
      socket.connect()
    }

    // Join chat room
    socket.emit('entry', { entry: true, room: chatId })

    // Set up listeners
    // socket.on('message', handleMessage) // subho off 11-aug-24
    socket.on('error', handleError)

    return () => {
      socket.off('message', handleMessage)
      socket.off('error', handleError)
      socketInitializedRef.current = false
    }
  }, [chatId, toast, checkIfAtBottom, scrollToBottom, currentUser?.userId])

  // Handle auto-scroll when messages change (for new messages)
  useEffect(() => {
    const currentLength = messages.length
    const previousLength = prevMessagesLengthRef.current

    if (currentLength > previousLength && !isInitialLoading && !isLoadingMore && initialLoadRef.current) {
      prevMessagesLengthRef.current = currentLength

      // Only auto-scroll if user was at bottom or if it's a sent message
      if (autoScroll && isAtBottom) {
        setTimeout(() => scrollToBottom('smooth'), 100)
      }
    }
  }, [messages.length, isInitialLoading, isLoadingMore, autoScroll, isAtBottom, scrollToBottom])

  // Mark messages as seen when messages change
  useEffect(() => {
    const currentLength = messages.length
    if (currentLength > 0 && chatId) {
      const timer = setTimeout(() => {
        if (socket.connected) {
          socket.emit('seen', { id: chatId })
        }
      }, 500)

      return () => clearTimeout(timer)
    }
  }, [messages.length, chatId])

  // Handle scroll for pagination and bottom detection
  const handleScroll = useCallback(
    (e: React.UIEvent<HTMLDivElement>) => {
      const { scrollTop, scrollHeight, clientHeight } = e.currentTarget

      // Clear any existing scroll timeout
      if (scrollTimeoutRef.current) {
        clearTimeout(scrollTimeoutRef.current)
      }

      // Mark as user scrolling
      isUserScrollingRef.current = true

      // Check if at bottom
      checkIfAtBottom()

      // Disable auto-scroll if user scrolled up manually
      const scrolledUp = scrollTop < lastScrollTopRef.current - 10
      if (scrolledUp && !isLoadingMore) {
        setAutoScroll(false)
      }

      lastScrollTopRef.current = scrollTop

      // Re-enable auto-scroll after user stops scrolling
      scrollTimeoutRef.current = setTimeout(() => {
        isUserScrollingRef.current = false
        if (isAtBottom) {
          setAutoScroll(true)
        }
      }, 1000)

      // Load more messages when scrolled to top
      if (scrollTop <= 100 && !isLoadingMore && !isInitialLoading && !isFetching && pagination?.hasNextPage && pagination.nextPage) {
        const prevScrollHeight = scrollHeight
        const prevScrollTop = scrollTop

        getMoreMessages({ chatId, page: pagination.nextPage })
          .unwrap()
          .then(() => {
            // Maintain scroll position after loading more messages
            setTimeout(() => {
              if (viewportRef.current) {
                const newScrollHeight = viewportRef.current.scrollHeight
                viewportRef.current.scrollTop = newScrollHeight - prevScrollHeight + prevScrollTop
              }
            }, 0)
          })
          .catch(error => {
            toast('Failed to load more messages.')
          })
      }
    },
    [chatId, isLoadingMore, isInitialLoading, isFetching, pagination, getMoreMessages, toast, checkIfAtBottom, isAtBottom]
  )

  // File handling
  const handleFileSelect = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = Array.from(e.target.files || [])
      if (files.length === 0) return

      const newFiles: AttachedFile[] = []
      let imageCount = attachedFiles.filter(f => f.type === 'image').length
      const hasVideo = attachedFiles.some(f => f.type === 'video')
      const hasDocument = attachedFiles.some(f => f.type === 'document')

      const showModal = (msg: string) => {
        setModalMessage(msg)
        setModalOpen(true)
      }

      for (const file of files) {
        // Validate file size (10MB limit)
        if (file.size > 10 * 1024 * 1024) {
          showModal('File size must be less than 10MB.')
          continue
        }

        const type = file.type.startsWith('image/') ? 'image' : file.type.startsWith('video/') ? 'video' : 'document'

        // Validate file type combinations
        if (type === 'image' && (hasVideo || hasDocument)) {
          showModal('You can only attach images or one video/document, not both.')
          break
        }
        if ((type === 'video' || type === 'document') && imageCount > 0) {
          showModal('You can only attach images or one video/document, not both.')
          break
        }

        // Enforce limits
        if (type === 'image' && imageCount >= 4) {
          showModal('You can attach up to 4 images only.')
          break
        }
        if ((type === 'video' || type === 'document') && (hasVideo || hasDocument)) {
          showModal('You can only attach one video or one document at a time.')
          break
        }

        const attachedFile: AttachedFile = {
          file,
          type,
          id: `${Date.now()}-${Math.random()}`
        }

        if (type === 'image' || type === 'video') {
          const reader = new FileReader()
          reader.onload = e => {
            attachedFile.preview = e.target?.result as string
            setAttachedFiles(prev => [...prev, attachedFile])
          }
          reader.onerror = () => {
            showModal('Failed to read file. Please try again.')
          }
          reader.readAsDataURL(file)
        } else {
          newFiles.push(attachedFile)
        }

        if (type === 'image') imageCount++
      }

      if (newFiles.length) {
        setAttachedFiles(prev => [...prev, ...newFiles])
      }

      // Reset input
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    },
    [attachedFiles]
  )

  const removeAttachedFile = useCallback((id: string) => {
    setAttachedFiles(prev => prev.filter(file => file.id !== id))
  }, [])

  // Message sending
  const handleSendMessage = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault()

      const messageText = message.trim()
      if (!messageText && attachedFiles.length === 0) return

      // Enable auto-scroll for sent messages
      setAutoScroll(true)

      try {
        const formData = new FormData()
        formData.append('message', messageText)

        attachedFiles.forEach(file => {
          formData.append('attachments', file.file)
        })

        await sendMessage({ chatId, data: formData }).unwrap()

        // Clear form
        setMessage('')
        setAttachedFiles([])

        // Reset textarea height
        if (textareaRef.current) {
          textareaRef.current.style.height = 'auto'
        }

        // Scroll to bottom after sending
        setTimeout(() => scrollToBottom('smooth'), 100)
      } catch (error: any) {
        console.error('Failed to send message:', error)
        toast(error?.data?.message || 'Please try again.')
      }
    },
    [message, attachedFiles, chatId, sendMessage, toast, scrollToBottom]
  )

  // Textarea auto-resize
  // const handleTextareaChange = useCallback((e: React.ChangeEvent<HTMLTextAreaElement>) => {
  //   setMessage(e.target.value)
  //   e.target.style.height = 'auto'
  //   e.target.style.height = `${Math.min(e.target.scrollHeight, 120)}px`
  // }, [])

  const handleTextareaChange = useCallback((e: React.ChangeEvent<HTMLTextAreaElement>) => {
    let value = e.target.value

    // Apply masking to Nepali phone numbers (starting with 98 or 97)
    value = maskNepaliPhoneNumbers(value)

    setMessage(value)

    // Auto-resize textarea
    e.target.style.height = 'auto'
    e.target.style.height = `${Math.min(e.target.scrollHeight, 120)}px`
  }, [])

  // Keyboard shortcuts
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault()
        handleSendMessage(e as any)
      }
    },
    [handleSendMessage]
  )

  // Handle scroll to bottom button click
  const handleScrollToBottomClick = useCallback(() => {
    setAutoScroll(true)
    scrollToBottom('smooth')
    setShowScrollToBottom(false)
  }, [scrollToBottom])

  // Memoize rendered messages to prevent unnecessary re-renders
  const renderedMessages = useMemo(() => {
    if (messages.length === 0) {
      return (
        <div className="flex h-full items-center justify-center text-gray-500">
          <div className="text-center">
            <p className="text-lg font-medium">No messages yet</p>
            <p className="text-sm">Start the conversation!</p>
          </div>
        </div>
      )
    }

    // Sort messages by creation date (oldest first for natural display)
    const sortedMessages = [...messages].sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())

    return sortedMessages.map((msg, index) => {
      const showTimestamp =
        index === sortedMessages.length - 1 ||
        (index < sortedMessages.length - 1 &&
          new Date(sortedMessages[index + 1].createdAt).getTime() - new Date(msg.createdAt).getTime() > 300000)

      const isCurrentUserMessage = msg.authorId === currentUser?.userId
      const isLastReadMessage =
        isCurrentUserMessage &&
        msg.seens?.some(seenUser => otherUsers.some(otherUser => otherUser.id === seenUser.id)) &&
        index === sortedMessages.length - 1

      return (
        <MessageItem
          key={msg.id}
          message={msg}
          isCurrentUser={isCurrentUserMessage}
          isLastReadMessage={isLastReadMessage as boolean}
          otherUsers={otherUsers}
          showTimestamp={showTimestamp}
          isGroupChat={Array.isArray(selectedChat?.members) && selectedChat.members.length > 2}
        />
      )
    })
  }, [messages, currentUser?.userId, otherUsers, selectedChat?.members])

  const renderAvatars = useCallback(() => {
    if (otherUsers.length === 1) {
      const user = otherUsers[0]
      return (
        <Avatar className="border-primary h-10 w-10 transition-colors hover:border-2">
          <AvatarImage
            src={user?.avatar ? buildImagePath(user.avatar) : '/placeholder.svg?height=40&width=40'}
            alt={user?.name || 'User'}
          />
          <AvatarFallback>{user?.name?.charAt(0).toUpperCase() || 'U'}</AvatarFallback>
        </Avatar>
      )
    } else if (otherUsers.length > 1) {
      return (
        <div className="relative h-10 w-10">
          {otherUsers.slice(0, 2).map((user, index) => (
            <Avatar
              key={user.id}
              className={`border-primary absolute h-6 w-6 border-2 transition-colors ${
                index === 0 ? 'top-0 left-0 z-10' : 'right-0 bottom-0 z-20'
              }`}
            >
              <AvatarImage
                src={user?.avatar ? buildImagePath(user.avatar) : '/placeholder.svg?height=24&width=24'}
                alt={user?.name || 'User'}
              />
              <AvatarFallback className="text-xs">{user?.name?.charAt(0).toUpperCase() || 'U'}</AvatarFallback>
            </Avatar>
          ))}
        </div>
      )
    }
    return null
  }, [otherUsers])

  const getFileIcon = useCallback((type: string) => {
    switch (type) {
      case 'image':
        return <ImageIcon className="h-4 w-4" />
      case 'video':
        return <Video className="h-4 w-4" />
      default:
        return <File className="h-4 w-4" />
    }
  }, [])

  if (error) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="text-center">
          <p className="font-medium text-red-500">Failed to load messages</p>
          <Button onClick={() => getMessages({ chatId, page: 1 })} variant="outline" className="mt-2">
            Try Again
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="relative flex h-full flex-col bg-linear-to-b from-slate-50 to-white">
      {/* Header */}
      <div className="flex items-center gap-3 border-b bg-white/80 p-4 shadow-sm backdrop-blur-sm">
        {isMobile && (
          <Button variant="ghost" size="icon" onClick={onBackToList} className="mr-1 hover:bg-slate-100">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        )}

        {otherUsers[0]?.role?.name === 'seller' && otherUsers.length === 1 ? (
          <Link href={`buyer/profile-view/${otherUsers[0]?.seller?.id}`}>{renderAvatars()}</Link>
        ) : (
          renderAvatars()
        )}

        <div className="min-w-0 flex-1">
          {otherUsers[0]?.role?.name === 'seller' && otherUsers.length === 1 ? (
            <Link href={`buyer/profile-view/${otherUsers[0]?.seller?.id}`} className="block">
              <h3 className="hover:text-primary truncate font-semibold text-slate-900 transition-colors">{displayName}</h3>
            </Link>
          ) : (
            <h3 className="truncate font-semibold text-slate-900">{displayName}</h3>
          )}
          {displayName !== 'Preview' && (
            <p className="text-sm text-slate-500">
              {otherUsers.length === 1
                ? otherUsers[0]?.active
                  ? 'Active now'
                  : otherUsers[0]?.lastActive
                    ? `Last active ${formatDistanceToNow(new Date(otherUsers[0].lastActive), { addSuffix: true })}`
                    : 'Not active'
                : `${otherUsers.length} members`}
            </p>
          )}
        </div>
      </div>

      {/* Loading indicator for more messages */}
      {(isLoadingMore || isFetching) && (
        <div className="absolute top-22 left-1/2 z-10 -translate-x-1/2">
          <div className="rounded-full bg-white p-2 shadow-lg">
            <Loader2 className="h-4 w-4 animate-spin text-blue-600" />
          </div>
        </div>
      )}

      {/* Messages */}
      <div className="relative flex-1 overflow-y-auto" onScroll={handleScroll} ref={viewportRef}>
        {isInitialLoading ? (
          <div className="flex h-full flex-col justify-end space-y-4 p-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <MessageSkeleton key={i} align={i % 2 === 0 ? 'start' : 'end'} />
            ))}
          </div>
        ) : (
          <div className="flex flex-col space-y-4 p-4">
            {/* Spacer to push messages to bottom initially */}
            {messages.length > 0 && <div className="min-h-0 flex-1" />}

            {renderedMessages}

            {/* Scroll anchor */}
            <div ref={messagesEndRef} className="h-1" />
          </div>
        )}
      </div>

      {/* Scroll to bottom button */}
      {showScrollToBottom && (
        <div className="absolute right-4 bottom-24 z-20">
          <Button
            onClick={handleScrollToBottomClick}
            size="icon"
            className="bg-primary hover:bg-primary/90 text-primary-foreground rounded-full shadow-lg"
          >
            <ChevronDown className="h-4 w-4" />
          </Button>
        </div>
      )}

      {/* Input Area */}
      <div className="border-t bg-white/90 p-4 backdrop-blur-sm">
        <form onSubmit={handleSendMessage} className="w-full">
          {/* File Attachments Preview */}
          {attachedFiles.length > 0 && (
            <div className="mb-3 flex flex-wrap gap-2">
              {attachedFiles.map(attachedFile => (
                <div key={attachedFile.id} className="group relative">
                  {attachedFile.type === 'image' && attachedFile.preview ? (
                    <div className="relative">
                      <img
                        src={attachedFile.preview || '/placeholder.svg'}
                        alt="Preview"
                        className="h-16 w-16 rounded-lg border-2 border-slate-200 object-cover"
                      />
                      <Button
                        type="button"
                        variant="destructive"
                        size="icon"
                        className="absolute -top-2 -right-2 h-6 w-6 rounded-full opacity-0 transition-opacity group-hover:opacity-100"
                        onClick={() => removeAttachedFile(attachedFile.id)}
                      >
                        <X className="h-3 w-3" />
                      </Button>
                    </div>
                  ) : (
                    <div className="group relative flex items-center gap-2 rounded-lg bg-slate-100 p-3 pr-8">
                      {getFileIcon(attachedFile.type)}
                      <span className="max-w-30 truncate text-sm font-medium text-slate-700">{attachedFile.file.name}</span>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-slate-200 opacity-0 transition-opacity group-hover:opacity-100 hover:bg-red-100"
                        onClick={() => removeAttachedFile(attachedFile.id)}
                      >
                        <X className="h-3 w-3" />
                      </Button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {selectedChat?.enable ? (
            <div className="flex items-end gap-2">
              {/* File attachment button */}
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="shrink-0 text-slate-600 transition-colors hover:bg-slate-100"
                onClick={() => fileInputRef.current?.click()}
                disabled={isSending}
              >
                <Paperclip className="h-5 w-5" />
              </Button>

              {/* Message input */}
              <div className="relative flex-1">
                <Textarea
                  ref={textareaRef}
                  placeholder="Type a message..."
                  value={message}
                  onChange={handleTextareaChange}
                  onKeyDown={handleKeyDown}
                  className="focus-visible:border-primary focus-visible:ring-primary max-h-30 min-h-10 resize-none rounded-md border-2 border-slate-200 bg-white pr-12 text-base shadow-sm transition-colors focus-visible:ring-1"
                  rows={1}
                  disabled={isSending}
                />
              </div>

              {/* Send button */}
              <Button
                type="submit"
                disabled={(!message.trim() && attachedFiles.length === 0) || isSending}
                className="h-10 shrink-0 rounded-md transition-all hover:scale-105"
              >
                {isSending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              </Button>
            </div>
          ) : (
            displayName !== 'Preview' && (
              <div className="text-muted-foreground flex items-center justify-center rounded-lg bg-slate-100 p-4 font-medium">
                This chat is closed because the project has been completed.
              </div>
            )
          )}
        </form>

        {/* Hidden file input */}
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept="image/*,video/*,.pdf,.doc,.docx,.txt"
          onChange={handleFileSelect}
          className="hidden"
        />
      </div>

      {/* File Validation Modal */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Attachment Warning</DialogTitle>
          </DialogHeader>
          <div className="text-muted-foreground my-4 text-sm">{modalMessage}</div>
          <DialogFooter>
            <Button onClick={() => setModalOpen(false)}>OK</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
