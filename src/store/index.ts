import { configureStore } from '@reduxjs/toolkit'
import { setupListeners } from '@reduxjs/toolkit/query'
import { api } from './api'
import { authReducer } from './features/auth/authSlice'
import chatReducer from './features/chat/chatReducer'
import messageReducer from './features/chat/messageReducer'
import connectionReducer from './features/connects/connectSlice'
import { dropdownReducer } from './features/dropdowns/dropdownSlice'
import { addressReducer } from './features/kyc-validation/kycSlice'
import { sidebarReducer } from './features/sidebar/sidebarSlice'
import { themeReducer } from './features/theme/themeSlice'

export const store = configureStore({
  reducer: {
    [api.reducerPath]: api.reducer,
    theme: themeReducer,
    sidebar: sidebarReducer,
    auth: authReducer,
    chatStore: chatReducer,
    messageStore: messageReducer,
    connectionsStore: connectionReducer,
    address: addressReducer,
    dropdown: dropdownReducer
  },
  middleware: getDefault => getDefault().concat(api.middleware)
})

setupListeners(store.dispatch)

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
