'use client'

import ForgotPasswordModal from '@/app/(auth)/auth/login/forget-password-modal'
import TwoFVerification from '@/app/(auth)/auth/login/TwoFVerification'
import InputField from '@/components/custom/input'
import { Button } from '@/components/ui/button'
import { redirectByRole } from '@/lib/utils'
import { useLoginMutation } from '@/store/features/user/userApi'
import { getGeoLocation } from '@/utils/getGeoLocation'
import { zodResolver } from '@hookform/resolvers/zod'
import { Lock, Mail } from 'lucide-react'
import { useRouter, useSearchParams } from 'next/navigation'
import { useState } from 'react'
// import ReCAPTCHA from 'react-google-recaptcha'
import { FormProvider, useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import { z } from 'zod'

// Define validation schema with zod
const loginSchema = z.object({
  email: z.string().min(1, { message: 'Email is required' }).email({ message: 'Please enter a valid email address' }),
  password: z.string().min(1, { message: 'Password is required' }),
  provider: z.string().optional()
})

// Infer the type from the schema
type LoginFormValues = z.infer<typeof loginSchema>

export default function LoginForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [login, { isLoading }] = useLoginMutation() // Use the login mutation
  const [forgotPasswordOpen, setForgotPasswordOpen] = useState(false)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [user, setUser] = useState(false)
  // const [recaptchaToken, setRecaptchaToken] = useState<string | null>(null)
  const { replace } = useRouter()

  // Get redirect parameter from URL
  const redirectPath = searchParams.get('redirect')

  const methods = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
      provider: 'email'
    }
  })

  const {
    handleSubmit,
    formState: { isSubmitting, errors }
  } = methods

  const onSubmit = async (data: LoginFormValues) => {
    data.provider = 'email'
    try {
      const geolocation = await getGeoLocation()
      const payload = {
        ...data
        // recaptchaToken // Include the token here
      }

      login({ data: payload, headers: geolocation })
        .unwrap()
        .then(response => {
          if (response?.twoFactorRequired) {
            setUser(response)
            return setIsModalOpen(true)
          } else {
            //============= user not two Factor open login section=============
            redirectByRole(response.user.role.name, true, redirectPath || undefined)
          }
        })
        .catch(error => {
          toast.error(error?.data?.message || 'Login failed, please try again.')
        })
    } catch (error: any) {
      toast.dismiss() // Dismiss all existing toasts
      if (error?.data?.message === 'Internal Server Error') {
        toast.error('Please check your credentials and try again.')
      } else {
        toast.error(error?.data?.message || 'Please check your credentials and try again.')
      }
    }
  }

  return (
    <>
      <FormProvider {...methods}>
        <form onSubmit={handleSubmit(onSubmit)} className="mx-auto flex w-full max-w-md flex-col gap-4 px-4 sm:gap-5 sm:px-6 md:px-4">
          {/* Email Field */}
          <InputField
            name="email"
            type="email"
            label="Email"
            placeholder="Enter your email"
            className="w-full text-sm"
            iconClass="text-gray-400"
            icon={<Mail className="size-4 md:size-5" />}
            required
            errorMessage={errors.email?.message}
          />
          {/* Password Field */}
          <div className="space-y-1">
            <InputField
              name="password"
              type="password"
              label="Password"
              placeholder="Enter your password"
              className="w-full text-sm"
              icon={<Lock className="size-4 text-gray-400 md:size-5" />}
              required
              errorMessage={errors.password?.message}
            />
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setForgotPasswordOpen(true)}
                className="text-primary text-xs hover:underline focus:outline-none sm:text-sm"
              >
                Forgot password?
              </button>
            </div>
          </div>

          {/* Submit Button */}
          <Button
            type="submit"
            disabled={isSubmitting || isLoading}
            className="bg-primary h-10 w-full text-sm text-white sm:h-11 sm:text-base md:mt-2"
          >
            {isSubmitting || isLoading ? 'Logging in...' : 'Login'}
          </Button>
        </form>
      </FormProvider>

      {/* Forgot Password Modal */}
      <ForgotPasswordModal isOpen={forgotPasswordOpen} onClose={() => setForgotPasswordOpen(false)} />
      <TwoFVerification open={isModalOpen} onClose={() => setIsModalOpen(false)} user={user} redirectPath={redirectPath} />
    </>
  )
}
