'use client'

import { deleteCookie, setCookie } from '@/lib/seterAndGeterCookies'
import { useGetSettingsPublicQuery } from '@/store/features/settings/settingsApi'
import { useLazyGetOwnProfileQuery } from '@/store/features/user/userApi'
import { saveAuthDataToLocalStorage } from '@/utils/buildImagePath'
import { isRouteMatch, MOBILE_ROUTES, PUBLIC_ROUTES, SHARED_ROUTES } from '@/utils/route-access'
import socket from '@/utils/socket-info/socket'

import { usePathname, useRouter } from 'next/navigation'
import type React from 'react'
import { useEffect, useState } from 'react'

const ROLE_BASE_PATHS: Record<string, string> = {
  buyer: '/buyer',
  seller: '/seller',
  admin: '/admin'
}

export default function AuthProvider({ children }: { children: React.ReactNode }): React.ReactNode {
  const pathname = usePathname()
  const router = useRouter()

  const isPublicPath = isRouteMatch(pathname, [...PUBLIC_ROUTES, ...MOBILE_ROUTES])
  const isCommonAuthPath = isRouteMatch(pathname, SHARED_ROUTES)

  const [loading, setLoading] = useState(true)
  const [mutOwnProfile, { isLoading: ownProfileLoading }] = useLazyGetOwnProfileQuery({ refetchOnFocus: true })
  const { data: getSettingsPublic, isLoading: settingsLoading } = useGetSettingsPublicQuery({})

  useEffect(() => {
    // Check existing permission status
    async function checkPermission() {
      saveAuthDataToLocalStorage()
      if (!navigator.permissions) return 'unknown'

      try {
        const status = await navigator.permissions.query({ name: 'geolocation' })

        const locationPermision = status.state === 'granted' ? 'granted' : 'denied'
        if (locationPermision === 'denied') {
          setCookie('userLocation', {})
          localStorage.removeItem('userLocation')
        }
        return locationPermision
      } catch (error) {
        console.error('Permission API error:', error)
        return 'unknown'
      }
    }
    checkPermission()
    // Skip auth check for public/common public routes
    if (isPublicPath) {
      setLoading(false)
      mutOwnProfile(null).unwrap()
      return
    }

    const checkAuth = async () => {
      try {
        const res = await mutOwnProfile(null).unwrap()
        if (res?.id && !socket.connected) {
          socket.connect()
        }

        const role = res?.user?.role?.name
        const roleBase = ROLE_BASE_PATHS[role]

        if (!roleBase) {
          router.replace('/')
          return
        }

        const hasAccessToRoleRoute = pathname.startsWith(roleBase)
        const hasAccessToCommonRoute = isCommonAuthPath

        if (!hasAccessToRoleRoute && !hasAccessToCommonRoute) {
          router.replace(role === 'seller' ? '/seller/find-work' : roleBase)
        }
      } catch (error) {
        await deleteCookie('yahachha').then(res => {
          router.replace('/auth/login?redirect=' + encodeURIComponent(pathname))
          return
        })
        router.replace('/auth/login?redirect=' + encodeURIComponent(pathname))
      } finally {
        setLoading(false)
      }
    }

    checkAuth()
  }, [pathname, isPublicPath, isCommonAuthPath, mutOwnProfile, router])
  if (loading) return <></>

  return <>{children}</>
}
