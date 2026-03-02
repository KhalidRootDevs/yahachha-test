import { api } from '@/store/api'

export const pnVerificationApi = api.injectEndpoints({
  overrideExisting: true,
  endpoints: builder => ({
    phoneVerification: builder.mutation({
      query: data => {
        return {
          url: `/verification/phone`,
          method: 'POST',
          body: data
        }
      },
      invalidatesTags: ['seller', 'User']
    }),
    twoFaOtpVerify: builder.mutation({
      query: data => {
        return {
          url: `/user/verifyTwoFA`,
          method: 'POST',
          body: data
        }
      },
      invalidatesTags: ['seller', 'User']
    }),
    phoneOtpVerify: builder.mutation({
      query: data => {
        return {
          url: `/verify/phone`,
          method: 'POST',
          body: data
        }
      },
      invalidatesTags: ['seller', 'User']
    }),
    resendOtpVerify: builder.mutation({
      query: ({ data, type }) => {
        return {
          url: `/user/resendOtp/${type}`,
          method: 'POST',
          body: data
        }
      },
      invalidatesTags: ['seller', 'User']
    })
  })
})

export const { usePhoneOtpVerifyMutation, useTwoFaOtpVerifyMutation, usePhoneVerificationMutation, useResendOtpVerifyMutation } =
  pnVerificationApi
