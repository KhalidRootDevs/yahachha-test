import { api } from '@/store/api'

export const incomeChartApi = api.injectEndpoints({
  overrideExisting: true,
  endpoints: builder => ({
    incomeChart: builder.query({
      query: year => {
        return {
          url: `/admin/income-chart?year=${year}`
          // method: 'GET',
        }
      },
      providesTags: ['incomeChart']
    }),
    userChart: builder.query({
      query: year => {
        return {
          url: `/admin/users-chart?year=${year}`
          // method: 'GET',
        }
      },
      providesTags: ['userChart']
    })
  })
})

export const { useIncomeChartQuery, useUserChartQuery } = incomeChartApi
