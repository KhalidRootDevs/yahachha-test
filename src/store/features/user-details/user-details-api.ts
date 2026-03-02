import { api } from '@/store/api'

const userDetailsApi = api.injectEndpoints({
  endpoints: builder => ({
    getUserKycDetails: builder.query({
      query: ({ role, id }) => ({
        url: `/kyc/user/${id}?role=${role}`
      }),
      providesTags: ['user-kyc-details']
    }),
    getUserJobHistory: builder.query({
      query: queries => {
        const values = Object.values(queries)
        if (values.length) return `/contract?${new URLSearchParams(queries)}`
        return '/contract'
      },
      providesTags: ['user-job-history']
    }),
    getUserBoostData: builder.query({
      query: queries => {
        const values = Object.values(queries)
        if (values.length) return `/boost?${new URLSearchParams(queries)}`
        return '/boost'
      }
    }),
    getUserBidInfo: builder.query({
      query: ({ sellerId, page }) => ({
        url: `/seller/bidPurchases/${sellerId}?page=${page}`
      })
    }),
    getUserSubscription: builder.query({
      query: ({ id }) => ({
        url: `/seller/subscriptions/${id}`
      })
    }),
    getUserDeviceInfo: builder.query({
      query: ({ id }) => ({
        url: `/user/single/devices/${id}?page=1`
      })
    }),
    getUserTransactionData: builder.query({
      query: queries => {
        const values = Object.values(queries)
        if (values.length) return `/transaction?${new URLSearchParams(queries)}`
        return '/transaction'
      }
    }),
    getUserJobBoostsData: builder.query({
      query: ({ role, id, page = 1, limit = 10 }) => ({
        url: `/boost/${role}/${id}?page=${page}&limit=${limit}`
      })
    })
  })
})
export const {
  useGetUserKycDetailsQuery,
  useGetUserJobHistoryQuery,
  useGetUserBoostDataQuery,
  useGetUserBidInfoQuery,
  useGetUserSubscriptionQuery,
  useGetUserDeviceInfoQuery,
  useGetUserTransactionDataQuery,
  useGetUserJobBoostsDataQuery
} = userDetailsApi
