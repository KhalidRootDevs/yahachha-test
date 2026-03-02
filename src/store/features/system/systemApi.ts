import { api } from '@/store/api'

export const adminApi = api.injectEndpoints({
  endpoints: builder => ({
    getSystemLogs: builder.query({
      query: queries => {
        const values = Object.values(queries || {})
        if (values.length) return `/system_logs?${new URLSearchParams(queries)}`
        return '/system_logs'
      },
      providesTags: ['system']
    })
  })
})

export const { useGetSystemLogsQuery } = adminApi
