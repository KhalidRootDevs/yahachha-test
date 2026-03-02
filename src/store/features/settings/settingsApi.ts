import { encodeBase64 } from '@/lib/utils'
import { api } from '@/store/api'

export const settingsApi = api.injectEndpoints({
  overrideExisting: true,
  endpoints: builder => ({
    getSettings: builder.query({
      query: query => {
        return {
          url: `/settings`,
          method: 'GET',
          params: query
        }
      },
      providesTags: ['settings']
    }),
    getSettingsPublic: builder.query({
      query: () => {
        return {
          url: `/settings/public`,
          method: 'GET'
        }
      },
      providesTags: ['settings'],
      async onQueryStarted(arg, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled
          // settings public stor local stor local
          const permissionDataEncode = encodeBase64(data)
          localStorage.setItem('settingsPub', permissionDataEncode ?? '') // settings public stor local
        } catch (error) {}
      }
    }),
    updateSettings: builder.mutation({
      query: data => {
        return {
          url: `/settings`,
          method: 'PATCH',
          body: data
        }
      },
      invalidatesTags: ['settings']
    })
  })
})

export const { useGetSettingsQuery, useUpdateSettingsMutation, useGetSettingsPublicQuery } = settingsApi
