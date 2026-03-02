'use client'

import { useIsMobile } from '@/hooks/use-mobile'
import { useRouter, useSearchParams } from 'next/navigation'
import { useCallback, useEffect, useRef, useState } from 'react'
import { ErrorBoundary } from 'react-error-boundary'
import { useSelector } from 'react-redux'
import ChatMessages from './components/chat-messages'
import ChatSidebar from './components/chat-sidebar'
import EmptyChatState from './components/empty-chat-state'
import Loading from './loading'

export default function ChatPage() {
  const [selectedChatId, setSelectedChatId] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const chats = useSelector((state: any) => state.chatStore.chats)
  const searchParams = useSearchParams()
  const router = useRouter()
  const isMobile = useIsMobile()

  // Refs to prevent infinite loops
  const prevChatIdRef = useRef<string | null>(null)
  const initializationRef = useRef(false)

  // Get the selected chat from the URL
  const chatId = searchParams.get('id')

  // Initialize chat selection once
  useEffect(() => {
    if (initializationRef.current) return

    initializationRef.current = true
    setLoading(true)

    const initializeChatId = () => {
      if (chatId) {
        setSelectedChatId(chatId)
        prevChatIdRef.current = chatId
      } else {
        // Check if there's a temporary chat in localStorage
        try {
          const tempChat = localStorage.getItem('tempChat')
          if (tempChat) {
            const parsedChat = JSON.parse(tempChat)
            setSelectedChatId(parsedChat.id)
            prevChatIdRef.current = parsedChat.id
          } else {
            setSelectedChatId(null)
            prevChatIdRef.current = null
          }
        } catch (error) {
          console.error('Error parsing tempChat from localStorage:', error)
          localStorage.removeItem('tempChat')
          setSelectedChatId(null)
          prevChatIdRef.current = null
        }
      }

      setLoading(false)
    }

    initializeChatId()
  }, [chatId])

  // Update selected chat when URL changes
  useEffect(() => {
    if (chatId !== prevChatIdRef.current && initializationRef.current) {
      setSelectedChatId(chatId)
      prevChatIdRef.current = chatId
    }
  }, [chatId])

  // Find the selected chat object
  const selectedChat = chats.find((chat: any) => chat.id === selectedChatId)
  // Reset if selected chat doesn't exist in the list
  useEffect(() => {
    if (selectedChatId && Array.isArray(chats) && chats.length > 0 && !selectedChat && !loading) {
      // setSelectedChatId(null)
      // router.push('/chat')
    }
  }, [selectedChatId, selectedChat, chats, loading, router])

  // Handle chat selection
  const handleSelectChat = useCallback(
    (id: string | null) => {
      if (id) {
        router.push(`/chat?id=${id}`)
      } else {
        router.push('/chat')
      }
    },
    [router]
  )

  // Handle back to list on mobile
  const handleBackToList = useCallback(() => {
    router.push('/chat')
  }, [router])

  // Render the appropriate content based on mobile/desktop and selection state
  const renderContent = useCallback(() => {
    if (loading) {
      return <Loading />
    }

    if (isMobile) {
      if (selectedChatId) {
        return <ChatMessages chatId={selectedChatId} selectedChat={selectedChat} onBackToList={handleBackToList} />
      } else {
        return <ChatSidebar onSelectChat={handleSelectChat} selectedChatId={selectedChatId} />
      }
    } else {
      return (
        <div className="flex h-full">
          <div className="h-full w-80 overflow-hidden">
            <ChatSidebar onSelectChat={handleSelectChat} selectedChatId={selectedChatId} />
          </div>
          <div className="flex-1">
            {selectedChatId ? (
              <ChatMessages chatId={selectedChatId} selectedChat={selectedChat} onBackToList={handleBackToList} />
            ) : (
              <EmptyChatState />
            )}
          </div>
        </div>
      )
    }
  }, [loading, isMobile, selectedChatId, selectedChat, handleBackToList, handleSelectChat])

  const ErrorFallback = useCallback(({ error, resetErrorBoundary }: { error: Error; resetErrorBoundary: () => void }) => {
    return (
      <div className="flex h-full items-center justify-center" role="alert">
        <div className="text-center">
          <p className="font-medium text-red-500">Something went wrong:</p>
          <pre className="mt-2 max-w-md overflow-auto text-sm text-gray-600">{error.message}</pre>
          <button
            onClick={resetErrorBoundary}
            className="mt-4 rounded bg-blue-500 px-4 py-2 text-white transition-colors hover:bg-blue-600"
          >
            Try again
          </button>
        </div>
      </div>
    )
  }, [])

  return (
    <div className="my-5 px-4">
      <ErrorBoundary FallbackComponent={ErrorFallback as any} onReset={() => window.location.reload()}>
        <div className="bg-background h-[calc(100vh-180px)] overflow-hidden rounded-lg border">{renderContent()}</div>
      </ErrorBoundary>
    </div>
  )
}
