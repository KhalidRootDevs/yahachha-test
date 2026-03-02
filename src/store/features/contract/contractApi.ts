import { api } from '@/store/api'

export const contactApi = api.injectEndpoints({
  overrideExisting: true,
  endpoints: builder => ({
    addContract: builder.mutation({
      query: data => {
        return {
          url: `/contract`,
          method: 'POST',
          body: data
        }
      },
      invalidatesTags: ['contract', 'project', 'seller']
    }),
    getContracts: builder.query({
      query: queries => {
        const values = Object.values(queries)
        if (values.length) return `/contract?${new URLSearchParams(queries)}`
        return '/contract'
      },
      providesTags: ['contract']
    }),
    getProjectContractForAdmin: builder.query({
      query: ({ id, queries }: { id: string; queries: any }) => {
        const values = Object.values(queries)
        if (values.length) return `/contract/admin/${id}?${new URLSearchParams(queries)}`
        return `/contract/admin/${id}`
      },
      providesTags: ['contract']
    }),
    getSingleContract: builder.query({
      query: (id: string) => `/contract/${id}`,
      providesTags: ['contract']
    }),
    updateContract: builder.mutation({
      query: ({ id, data }) => {
        return {
          url: `/contract/${id}`,
          method: 'PATCH',
          body: data
        }
      },
      invalidatesTags: ['contract']
    }),
    extendContractDeadline: builder.mutation({
      query: data => {
        return {
          url: `/deadline-extend-request`,
          method: 'POST',
          body: data
        }
      },
      invalidatesTags: ['contract']
    }),
    acceptDeadlineRequest: builder.mutation({
      query: id => {
        return {
          url: `/accept-deadline-extend-request/${id}`,
          method: 'POST'
        }
      },
      invalidatesTags: ['contract']
    }),
    declineDeadlineRequest: builder.mutation({
      query: id => {
        return {
          url: `/decline-deadline-extend-request/${id}`,
          method: 'POST'
        }
      },
      invalidatesTags: ['contract']
    }),
    deleteContract: builder.mutation({
      query: id => {
        return {
          url: `/contract/${id}`,
          method: 'DELETE'
        }
      },
      invalidatesTags: ['contract']
    }),
    statusUpdateContract: builder.mutation({
      query: ({ id, status }) => {
        return {
          url: `/contract/${status}/${id}`,
          method: 'PATCH'
        }
      },
      invalidatesTags: ['contract', 'project', 'seller']
    }),
    updateDeadlineExtensionRequest: builder.mutation({
      query: ({ id, data }) => {
        return {
          url: `/deadline-extension-request/${id}`,
          method: 'PATCH',
          body: data
        }
      },
      invalidatesTags: ['contract']
    }),
    submitVatDocument: builder.mutation({
      query: ({ type, id, formData }) => ({
        url: `/seller_vat/${type}/${id}`,
        method: 'POST',
        body: formData
      }),
      invalidatesTags: ['contract-documents', 'contract']
    }),
    getSubmittedDocument: builder.query({
      query: ({ type, id, sellerId }) => ({
        url: `/seller_vat/${type}/${id}/null`,
        method: 'GET'
      }),
      providesTags: ['contract-documents']
    }),
    getContractDocumentPdf: builder.query({
      query: ({ type, id }) => ({
        url: `/seller_vat/access_vat_document/${type}/${id}`,
        method: 'GET'
      })
    })
  })
})

export const {
  useAddContractMutation,
  useGetProjectContractForAdminQuery,
  useDeleteContractMutation,
  useGetContractsQuery,
  useGetSingleContractQuery,
  useUpdateContractMutation,
  useExtendContractDeadlineMutation,
  useUpdateDeadlineExtensionRequestMutation,
  useAcceptDeadlineRequestMutation,
  useDeclineDeadlineRequestMutation,
  useStatusUpdateContractMutation,
  useSubmitVatDocumentMutation,
  useGetSubmittedDocumentQuery,
  useGetContractDocumentPdfQuery,
  useLazyGetContractDocumentPdfQuery
} = contactApi
