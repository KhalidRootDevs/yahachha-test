import type { IChat, IMessage } from '@/types'
import { createSlice, type PayloadAction } from '@reduxjs/toolkit'

interface ChatState {
  chats: IChat[]
  pagination: {
    totalDocs: number
    limit: number
    page: number
    totalPages: number
    hasNextPage: boolean
    nextPage: number | null
    hasPrevPage: boolean
    prevPage: number | null
  }
  isLoading: boolean
  error: string | null
}

const initialState: ChatState = {
  chats: [],
  pagination: {
    totalDocs: 0,
    limit: 10,
    page: 1,
    totalPages: 1,
    hasNextPage: false,
    nextPage: null,
    hasPrevPage: false,
    prevPage: null
  },
  isLoading: false,
  error: null
}

const chatSlice = createSlice({
  name: 'chat',
  initialState,
  reducers: {
    setValue: (state, action: PayloadAction<{ target: keyof ChatState; value: any }>) => {
      // @ts-ignore
      state[action.payload.target] = action.payload.value
    },

    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload
      if (action.payload) {
        state.error = null
      }
    },

    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload
      state.isLoading = false
    },

    clearChats: state => {
      state.chats = []
      state.error = null
    },

    // This reducer now ensures uniqueness and places the chat at the top
    createchat: (state, action: PayloadAction<IChat>) => {
      // Filter out the existing chat if it's already in the array
      const filteredChats = state.chats.filter(chat => chat.id !== action.payload.id)
      // Add the new/updated chat to the beginning of the array
      state.chats = [action.payload, ...filteredChats]
    },

    // This reducer adds more chats (e.g., from pagination) and deduplicates
    pushchat: (state, action: PayloadAction<IChat[]>) => {
      const existingIds = new Set(state.chats.map(chat => chat.id))
      const newChats = action.payload.filter(chat => !existingIds.has(chat.id))
      state.chats = [...state.chats, ...newChats]
    },

    // This reducer updates an existing chat
    updateChat: (state, action: PayloadAction<Partial<IChat> & { id: string }>) => {
      state.chats = state.chats.map(chat => (chat.id === action.payload.id ? { ...chat, ...action.payload } : chat))
    },

    // This reducer updates the last message of a chat and moves it to the top
    updaterecentmessage: (state, action: PayloadAction<{ chatId: string; lastMessage: IMessage }>) => {
      const { chatId, lastMessage } = action.payload
      const chatToUpdate = state.chats.find(chat => chat.id === chatId)

      if (chatToUpdate) {
        const updatedChat = { ...chatToUpdate, lastMessage }
        // Remove the old chat and add the updated one to the beginning
        state.chats = [updatedChat, ...state.chats.filter(chat => chat.id !== chatId)]
      }
    },

    removechat: (state, action: PayloadAction<string>) => {
      state.chats = state.chats.filter(chat => chat.id !== action.payload)
    }
  }
})

export const { setValue, setLoading, setError, clearChats, createchat, pushchat, updateChat, updaterecentmessage, removechat } =
  chatSlice.actions

export default chatSlice.reducer
