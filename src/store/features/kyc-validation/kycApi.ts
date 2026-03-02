import { api } from '@/store/api'

export const kycApi = api.injectEndpoints({
  overrideExisting: true,
  endpoints: builder => ({
    draftKyc: builder.mutation({
      query: data => {
        return {
          url: `/kyc/draft`,
          method: 'POST',
          body: data
        }
      },
      invalidatesTags: ['kyc']
    }),
    addKyc: builder.mutation({
      query: data => {
        return {
          url: `/kyc/submit`,
          method: 'POST',
          body: data
        }
      },
      invalidatesTags: ['kyc']
    }),
    getKycImage: builder.query({
      query: queries => {
        const values = Object.values(queries)
        if (values.length) return `/kyc/accessDocuments?${new URLSearchParams(queries)}`
        return '/kyc/accessDocuments'
      },
      providesTags: ['kyc']
    }),
    getKyc: builder.query({
      query: queries => {
        const values = Object.values(queries)
        if (values.length) return `/kyc/me?${new URLSearchParams(queries)}`
        return '/kyc/me'
      },
      providesTags: ['kyc']
    }),
    getAddress: builder.query({
      query: queries => {
        const values = Object.values(queries)
        if (values.length) return `/address/province?${new URLSearchParams(queries)}`
        return '/address/province'
      },
      providesTags: ['address']
    }),

    updateInvitation: builder.mutation({
      query: ({ id, data }) => {
        return {
          url: `/invitation/${id}`,
          method: 'PATCH',
          body: data
        }
      },
      invalidatesTags: ['invitation', 'seller']
    }),
    manageAddress: builder.mutation({
      query: ({ type, id, ...body }) => {
        return {
          url: `/address/${type}/${id}`,
          method: 'PATCH',
          body
        }
      },
      invalidatesTags: ['address']
    }),
    deleteAddress: builder.mutation({
      query: ({ type, id }) => {
        return {
          url: `/address/${type}/${id}`,
          method: 'DELETE'
        }
      },
      invalidatesTags: ['address']
    })
  })
})

export const {
  useDraftKycMutation,
  useAddKycMutation,
  useGetKycQuery,
  useUpdateInvitationMutation,
  useGetKycImageQuery,
  useGetAddressQuery,
  useManageAddressMutation,
  useDeleteAddressMutation
} = kycApi
