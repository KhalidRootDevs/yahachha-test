import { api } from '@/store/api'
import socket from '@/utils/socket-info/socket'
import toast from 'react-hot-toast'
import { createchat, pushchat, setValue, updateChat, updaterecentmessage } from './chatReducer'
import { clearMessages, createmessage, pushmessage, setValue as setMessages, updateseen } from './messageReducer'

export const chatApi = api.injectEndpoints({
  overrideExisting: true,
  endpoints: builder => ({
    addChat: builder.mutation({
      query: connectionId => ({
        url: `/chat/${connectionId}`
      }),
      onQueryStarted: async (connectionId, { dispatch, queryFulfilled }) => {
        try {
          const { data } = await queryFulfilled
          dispatch(createchat(data)) // This will now deduplicate and move to top
        } catch (error: any) {
          console.error('Failed to create chat:', error)
          // Re-throw with more detailed error information
          throw new Error(error?.data?.message || error?.message || `Failed to create chat for connection ${connectionId}`)
        }
      }
    }),

    addDirectChat: builder.mutation({
      query: sellerId => ({
        url: `/chat/direct/${sellerId}`
      }),
      onQueryStarted: async (sellerId, { dispatch, queryFulfilled }) => {
        try {
          const { data } = await queryFulfilled
          dispatch(createchat(data)) // This will now deduplicate and move to top
        } catch (error: any) {
          toast.error('Failed to create direct chat with seller')
          console.error('Failed to create direct chat:', error)
          // throw new Error(error?.data?.message || error?.message || `Failed to create direct chat with seller ${sellerId}`)
        }
      }
    }),

    connectAdmin: builder.mutation({
      query: chatId => ({
        url: `/chat/${chatId}`,
        method: 'PATCH'
      })
    }),

    getChat: builder.query({
      query: (params = {}) => {
        const searchParams = new URLSearchParams({
          page: '1',
          ...(params.search && { search: params.search }),
          ...(params.filter && { filter: params.filter })
        })
        return `/chat?${searchParams.toString()}`
      },
      keepUnusedDataFor: 0,
      onQueryStarted: async (arg, { dispatch, queryFulfilled }) => {
        try {
          const { data } = await queryFulfilled
          const { docs, ...pagination } = data

          dispatch(setValue({ target: 'chats', value: docs })) // This replaces the array with fresh data

          // Handle temporary chat from localStorage
          if (typeof window !== 'undefined') {
            const tempChat = localStorage.getItem('tempChat')
            if (tempChat) {
              try {
                const parsedTempChat = JSON.parse(tempChat)
                // Use createchat to ensure deduplication and correct positioning
                dispatch(createchat(parsedTempChat))
                localStorage.removeItem('tempChat') // Clear after processing
              } catch (error) {
                console.error('Failed to parse temp chat:', error)
                localStorage.removeItem('tempChat')
              }
            }
          }

          // Initialize socket connection with proper error handling
          if (!socket.connected) {
            socket.connect()
          }

          // Set up socket listeners with cleanup
          const handleSeen = (data: any) => {
            if (data?.messages) dispatch(updateseen(data.messages))
            if (data?.chat) dispatch(updateChat(data.chat))
          }

          const handleNewChat = (data: any) => {
            dispatch(createchat(data)) // This will now deduplicate and move to top
          }

          socket.off('seen').on('seen', handleSeen)
          socket.off('newChat').on('newChat', handleNewChat)
        } catch (error) {
          console.error('Failed to fetch chats:', error)
        }
      }
    }),

    getMoreChat: builder.query({
      query: (params = {}) => {
        const searchParams = new URLSearchParams({
          page: String(params.page || 1),
          ...(params.search && { search: params.search }),
          ...(params.filter && { filter: params.filter })
        })
        return `/chat?${searchParams.toString()}`
      },
      keepUnusedDataFor: 0,
      onQueryStarted: async (arg, { dispatch, queryFulfilled }) => {
        try {
          dispatch(
            setValue({
              target: 'pagination',
              value: { page: arg.page }
            })
          )

          const { data } = await queryFulfilled
          const { docs, ...pagination } = data

          dispatch(pushchat(docs)) // pushchat already handles deduplication
          dispatch(setValue({ target: 'pagination', value: pagination }))
        } catch (error) {
          console.error('Failed to fetch more chats:', error)
        }
      }
    }),
    getAdminChatOverview: builder.query({
      query: (params = {}) => {
        const searchParams = new URLSearchParams({
          page: String(params.page || 1),
          ...(params.search && { search: params.search })
        })
        return `/chat/chat-overview?${searchParams.toString()}`
      }
    }),
    sendMessage: builder.mutation({
      query: ({ chatId, data }: { chatId: string; data: FormData }) => ({
        url: `/message/${chatId}`,
        method: 'POST',
        body: data
      }),
      onQueryStarted: async ({ chatId }, { dispatch, queryFulfilled }) => {
        try {
          const { data: message } = await queryFulfilled

          // Optimistically update the UI
          dispatch(createmessage(message))
          dispatch(updaterecentmessage({ chatId, lastMessage: message })) // This will now move chat to top

          // Emit socket event for real-time updates
          socket.emit('message', {
            chatId,
            message
          })
        } catch (error) {
          console.error('Failed to send message:', error)
          throw error
        }
      }
    }),

    getMessages: builder.query({
      query: ({ chatId, page = 1 }) => `/message/${chatId}?page=${page}`,
      keepUnusedDataFor: 0,
      onQueryStarted: async (arg, { dispatch, queryFulfilled }) => {
        try {
          // Clear existing messages when loading new chat
          dispatch(clearMessages())

          const { data } = await queryFulfilled
          const { docs, ...pagination } = data

          dispatch(setMessages({ target: 'messages', value: docs }))
          dispatch(setMessages({ target: 'pagination', value: pagination }))

          // Join chat room
          socket.emit('entry', { entry: true, room: arg.chatId })

          // Set up message listener with deduplication
          const handleMessage = (newMessage: any) => {
            dispatch(createmessage(newMessage))
            dispatch(
              updaterecentmessage({
                chatId: arg.chatId,
                lastMessage: newMessage
              })
            )
          }

          socket.off('message').on('message', handleMessage)
        } catch (error) {
          console.error('Failed to fetch messages:', error)
        }
      }
    }),

    getMoreMessages: builder.query({
      query: ({ chatId, page }) => `/message/${chatId}?page=${page}`,
      keepUnusedDataFor: 0,
      onQueryStarted: async (arg, { dispatch, queryFulfilled }) => {
        try {
          dispatch(
            setMessages({
              target: 'pagination',
              value: { page: arg.page }
            })
          )

          const { data } = await queryFulfilled
          const { docs, ...pagination } = data

          dispatch(pushmessage(docs))
          dispatch(setMessages({ target: 'pagination', value: pagination }))
        } catch (error) {
          console.error('Failed to fetch more messages:', error)
        }
      }
    })
  })
})

export const {
  useAddChatMutation,
  useConnectAdminMutation,
  useAddDirectChatMutation,
  useSendMessageMutation,
  useLazyGetChatQuery,
  useLazyGetMoreChatQuery,
  useLazyGetMessagesQuery,
  useLazyGetMoreMessagesQuery,
  useGetAdminChatOverviewQuery,
  useLazyGetAdminChatOverviewQuery
} = chatApi
