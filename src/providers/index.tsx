'use client'

import { store } from '@/store'
import { disableConsoleInProduction } from '@/utils/disableConsole'
import { Provider as ReduxProvider } from 'react-redux'
import AuthProvider from './auth-provider'

export function Providers({ children }: { children: React.ReactNode }) {
  disableConsoleInProduction()

  return (
    <ReduxProvider store={store}>
      <AuthProvider>{children}</AuthProvider>
    </ReduxProvider>
  )
}
