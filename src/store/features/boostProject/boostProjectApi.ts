import { api } from '@/store/api'

export const boostProjectApi = api.injectEndpoints({
  overrideExisting: true,
  endpoints: builder => ({
    getBoostProject: builder.query({
      query: queries => {
        const values = Object.values(queries)
        if (values.length) return `/project/boosted?${new URLSearchParams(queries)}`
        return '/project/boosted'
      },
      providesTags: ['boost-project']
    }),

    getSingleBoostProject: builder.query({
      query: (projectId: string) => `/payment/boost-project/${projectId}`,
      providesTags: ['boost-project']
    }),
    suspendBoostProject: builder.mutation({
      query: id => {
        return {
          url: `/project/suspend_boost/${id}`,
          method: 'POST'
        }
      },
      invalidatesTags: ['boost-project']
    })
  })
})

export const { useGetBoostProjectQuery, useGetSingleBoostProjectQuery, useSuspendBoostProjectMutation } = boostProjectApi
