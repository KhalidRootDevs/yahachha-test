import { api } from '@/store/api'

const adminKycApi = api.injectEndpoints({
  endpoints: builder => ({
    getAllKyc: builder.query({
      query: queries => {
        const values = Object.values(queries)
        if (values.length) return `/kyc?${new URLSearchParams(queries)}`
        return '/kyc'
      },
      providesTags: ['admin-kyc']
    }),
    approveKyc: builder.mutation({
      query: params => {
        return {
          url: `/kyc/approve/${params}`,
          method: 'POST'
        }
      },
      invalidatesTags: ['admin-kyc', 'user-kyc-details']
    }),
    rejectKyc: builder.mutation({
      query: ({ role, id, reject_reason }) => ({
        url: `/kyc/reject/${role}/${id}`,
        method: 'POST',
        body: { reject_reason }
      }),
      invalidatesTags: ['admin-kyc', 'user-kyc-details']
    })
  })
})

export const { useGetAllKycQuery, useApproveKycMutation, useRejectKycMutation } = adminKycApi
