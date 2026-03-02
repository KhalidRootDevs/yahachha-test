import { api } from '@/store/api'

export const buyerApi = api.injectEndpoints({
  overrideExisting: true,
  endpoints: builder => ({
    InterestsCategoryAdd: builder.mutation({
      query: data => {
        return {
          url: `buyer/categories`,
          method: 'PATCH',
          body: { categories: data }
        }
      },
      invalidatesTags: ['InterestsCategory', 'Project', 'User']
    }),
    getJobPostBoostAnalytics: builder.query<any, { id: string; date?: any }>({
      query: ({ id, date }) => {
        return {
          url: `/analytics/project/${id}`,
          method: 'GET',
          params: date
        }
      },
      providesTags: ['buyer']
    })
  })
})

export const { useInterestsCategoryAddMutation, useGetJobPostBoostAnalyticsQuery } = buyerApi
