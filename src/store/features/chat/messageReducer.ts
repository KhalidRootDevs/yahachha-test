import type { IMessage } from '@/types'
import { createSlice, type PayloadAction } from '@reduxjs/toolkit'

interface MessageState {
  messages: IMessage[]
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

const initialState: MessageState = {
  messages: [],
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

const messageSlice = createSlice({
  name: 'messages',
  initialState,
  reducers: {
    setValue: (state, action: PayloadAction<{ target: keyof MessageState; value: any }>) => {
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

    clearMessages: state => {
      state.messages = []
      state.error = null
    },

    createmessage: (state, action: PayloadAction<IMessage>) => {
      // Prevent duplicate messages
      const exists = state.messages.some(msg => msg.id === action.payload.id)
      if (!exists) {
        state.messages = [action.payload, ...state.messages]
      }
    },

    pushmessage: (state, action: PayloadAction<IMessage[]>) => {
      // Filter out duplicates when adding older messages
      const existingIds = new Set(state.messages.map(msg => msg.id))
      const newMessages = action.payload.filter(msg => !existingIds.has(msg.id))
      state.messages = [...state.messages, ...newMessages]
    },

    updateseen: (state, action: PayloadAction<IMessage[]>) => {
      const updatedMessages = action.payload
      state.messages = state.messages.map(message => {
        const updated = updatedMessages.find(m => m.id === message.id)
        return updated ? { ...message, seens: updated.seens } : message
      })
    },

    updatemessage: (state, action: PayloadAction<Partial<IMessage> & { id: string }>) => {
      state.messages = state.messages.map(message => (message.id === action.payload.id ? { ...message, ...action.payload } : message))
    },

    removemessage: (state, action: PayloadAction<string>) => {
      state.messages = state.messages.filter(msg => msg.id !== action.payload)
    }
  }
})

export const { setValue, setLoading, setError, clearMessages, createmessage, pushmessage, updateseen, updatemessage, removemessage } =
  messageSlice.actions

export default messageSlice.reducer
