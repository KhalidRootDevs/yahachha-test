import getDeviceType from '@/utils/getDeviceType'
import { isRouteMatch, MOBILE_ROUTES, PUBLIC_ROUTES, SHARED_ROUTES } from '@/utils/route-access'
import type { BaseQueryFn, FetchArgs, FetchBaseQueryError } from '@reduxjs/toolkit/query'
import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'
import { userLogout } from './features/auth/authSlice'

const baseUrl = process.env.NEXT_PUBLIC_SERVER_URL

const isPublicOrSharedRoute = (path: string) => {
  const isPublicPath = isRouteMatch(path, PUBLIC_ROUTES)
  const isCommonAuthPath = isRouteMatch(path, SHARED_ROUTES)
  const isMobilePath = isRouteMatch(path, MOBILE_ROUTES)

  return isPublicPath || isCommonAuthPath || isMobilePath
}

const rawBaseQuery = fetchBaseQuery({
  baseUrl,
  credentials: 'include',
  prepareHeaders: async headers => {
    headers.set('device-type', getDeviceType())
    return headers
  }
})

const customBaseQuery: BaseQueryFn<string | FetchArgs, unknown, FetchBaseQueryError> = async (args, api, extraOptions) => {
  let result = await rawBaseQuery(args, api, extraOptions)

  const pathname = typeof window !== 'undefined' ? window.location.pathname : ''

  if (result.error?.status === 401 && !isPublicOrSharedRoute(pathname)) {
    const refreshResult = await rawBaseQuery('/user/refresh', api, extraOptions)

    if (refreshResult?.data) {
      result = await rawBaseQuery(args, api, extraOptions)
    } else {
      api.dispatch(userLogout())
      window.location.reload()
    }
  }

  return result
}

export const api = createApi({
  baseQuery: customBaseQuery,
  endpoints: () => ({}),
  tagTypes: [
    'User',
    'Project',
    'Service',
    'seller',
    'project',
    'subscription',
    'subscription_payments',
    'category',
    'contact',
    'settings',
    'portfolio',
    'banner',
    'certifications',
    'buyer',
    'contract',
    'proposal',
    'dispute',
    'Admin',
    'review',
    'invitation',
    'hire',
    'blog',
    'bill',
    'boost',
    'bidPackage',
    'notification',
    'faq',
    'transaction',
    'withdraw',
    'devices',
    'history',
    'boost-profile',
    'boost-project',
    'bid-point',
    'only-subscription',
    'commission',
    'analytics',
    'pending-verification',
    'pending-dispute',
    'InterestsCategory',
    'kyc',
    'admin-kyc',
    'address',
    'system',
    'user-job-history',
    'banner_me',
    'contract-documents',
    'user-kyc-details',
    'unsubscribe',
    'incomeChart',
    'userChart',
    'blog_category'
  ]
})
