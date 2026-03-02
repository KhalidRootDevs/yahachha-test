'use client'

import { useAppSelector } from '@/hooks/use-store'

export function useAuth() {
  const { user, isAuthenticated } = useAppSelector(state => state.auth)

  return { user, isAuthenticated }
}
