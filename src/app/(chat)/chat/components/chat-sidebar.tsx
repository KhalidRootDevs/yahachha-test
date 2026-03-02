'use client'

import { Input } from '@/components/ui/input'
import { useDebounce } from '@/hooks/useDebounce'
import { useLazyGetChatQuery, useLazyGetMoreChatQuery } from '@/store/features/chat/chatApi'
import type { IChat } from '@/types'
import socket from '@/utils/socket-info/socket'
import { Search } from 'lucide-react'
import type React from 'react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useSelector } from 'react-redux'
import ChatItem from './chat-item'
import ChatItemSkeleton from './chat-item-skeleton'

interface ChatSidebarProps {
  onSelectChat: (chatId: string | null) => void
  selectedChatId: string | null
}

export default function ChatSidebar({ onSelectChat, selectedChatId }: ChatSidebarProps) {
  const [searchTerm, setSearchTerm] = useState('')
  const debouncedSearchTerm = useDebounce(searchTerm, 500)
  const [getChats, { isLoading, isError }] = useLazyGetChatQuery()
  const [getMoreChats] = useLazyGetMoreChatQuery()
  const chats = useSelector((state: any) => state.chatStore.chats)
  const pagination = useSelector((state: any) => state.chatStore.pagination)
  const scrollAreaRef = useRef<HTMLDivElement>(null)
  const [isLoadingMore, setIsLoadingMore] = useState(false)

  // Refs to track previous search term and prevent multiple fetches
  const prevSearchRef = useRef<string>('')
  const fetchingRef = useRef(false) // Prevents concurrent API calls
  const hasTriggeredInitialFetch = useRef(false) // New ref to track initial fetch

  // Fetch chats when search term changes or on initial mount
  useEffect(() => {
    const shouldFetch =
      (!hasTriggeredInitialFetch.current && !fetchingRef.current) || (debouncedSearchTerm !== prevSearchRef.current && !fetchingRef.current)

    if (shouldFetch) {
      // Update prevSearchRef for subsequent checks
      prevSearchRef.current = debouncedSearchTerm
      fetchingRef.current = true // Mark as fetching

      getChats({ search: debouncedSearchTerm || undefined })
        .unwrap()
        .catch(error => console.error('Failed to fetch chats:', error))
        .finally(() => {
          fetchingRef.current = false // Reset fetching status
          hasTriggeredInitialFetch.current = true // Mark initial fetch as done
        })
    }

    // Cleanup socket listeners
    return () => {
      socket.off('newChat')
    }
  }, [debouncedSearchTerm, getChats]) // Dependencies remain the same

  const handleScroll = useCallback(
    async (e: React.UIEvent<HTMLDivElement>) => {
      const { scrollTop, scrollHeight, clientHeight } = e.currentTarget

      if (
        scrollHeight - scrollTop - clientHeight < 50 && // Near bottom
        pagination?.hasNextPage && // More pages available
        !isLoadingMore && // Not already loading more
        !fetchingRef.current // No other fetch in progress (e.g., search)
      ) {
        setIsLoadingMore(true)
        fetchingRef.current = true // Mark as fetching to prevent multiple calls

        try {
          const params: any = { page: pagination.nextPage }
          if (debouncedSearchTerm) {
            params.search = debouncedSearchTerm
          }
          await getMoreChats(params).unwrap()
        } catch (error) {
          console.error('Failed to load more chats:', error)
        } finally {
          setIsLoadingMore(false)
          fetchingRef.current = false // Reset fetching status
        }
      }
    },
    [pagination?.hasNextPage, pagination.nextPage, isLoadingMore, debouncedSearchTerm, getMoreChats]
  )

  // Memoize sorted chats to prevent unnecessary re-renders
  const sortedChats = useMemo(() => {
    if (!Array.isArray(chats) || chats.length === 0) return []

    return [...chats].sort((a: IChat, b: IChat) => {
      const aTime = a?.lastMessage?.createdAt ? new Date(a.lastMessage.createdAt).getTime() : 0
      const bTime = b?.lastMessage?.createdAt ? new Date(b.lastMessage.createdAt).getTime() : 0
      return bTime - aTime
    })
  }, [chats])

  return (
    <div className="flex h-full flex-col border-r">
      <div className="border-b p-4 shadow-sm">
        <div className="relative">
          <Search className="text-muted-foreground absolute top-2.5 left-2.5 h-4 w-4" />
          <Input
            placeholder="Search user name, project title"
            className="pl-8"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="relative flex-1 overflow-y-auto" onScroll={handleScroll} ref={scrollAreaRef}>
        {isLoading ? (
          <div className="space-y-2 p-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <ChatItemSkeleton key={i} align="start" />
            ))}
          </div>
        ) : isError ? (
          <div className="text-muted-foreground p-4 text-center">Failed to load conversations.</div>
        ) : (
          <>
            {sortedChats.length > 0 ? (
              <div className="space-y-2 p-3">
                {sortedChats.map((chat: IChat) => (
                  <ChatItem key={chat.id} chat={chat} isSelected={selectedChatId === chat.id} onClick={() => onSelectChat(chat.id)} />
                ))}
              </div>
            ) : (
              <div className="text-muted-foreground p-4 text-center">You have no new messages.</div>
            )}

            {isLoadingMore && (
              <div className="p-3">
                <ChatItemSkeleton align="start" />
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
