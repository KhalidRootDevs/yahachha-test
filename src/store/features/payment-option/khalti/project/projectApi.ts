import { api } from '@/store/api'

export const ProjectBillApi = api.injectEndpoints({
  overrideExisting: true,
  endpoints: builder => ({
    createProjectBill: builder.mutation({
      query: ({ type, id, data }) => {
        return {
          url: `/create-bill-khalti/${type}/${id} `,
          method: 'POST',
          body: data
        }
      }
    })
  })
})

export const { useCreateProjectBillMutation } = ProjectBillApi
