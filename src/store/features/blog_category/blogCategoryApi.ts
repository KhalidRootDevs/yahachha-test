import { api } from '@/store/api'

export const blogCategoryApi = api.injectEndpoints({
  overrideExisting: true,
  endpoints: builder => ({
    addBlogCategory: builder.mutation({
      query: data => {
        return {
          url: `/blog_category`,
          method: 'POST',
          body: data
        }
      },
      invalidatesTags: ['blog_category']
    }),
    getBlogCategories: builder.query({
      query: queries => {
        const values = Object.values(queries)
        if (values.length) return `/blog_category?${new URLSearchParams(queries)}`
        return '/blog_category'
      },
      providesTags: ['blog_category']
    }),
    updateBlogCategory: builder.mutation({
      query: ({ id, data }) => {
        return {
          url: `/blog_category/${id}`,
          method: 'PATCH',
          body: data
        }
      },
      invalidatesTags: ['blog_category']
    }),
    deleteBlogCategory: builder.mutation({
      query: id => {
        return {
          url: `/blog_category/${id}`,
          method: 'DELETE'
        }
      },
      invalidatesTags: ['blog_category']
    })
  })
})

export const { useAddBlogCategoryMutation, useGetBlogCategoriesQuery, useUpdateBlogCategoryMutation, useDeleteBlogCategoryMutation } =
  blogCategoryApi
