'use client'

import InputField from '@/components/custom/input'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { useSignupWithOtpMutation } from '@/store/features/user/userApi'
import { getGeoLocation } from '@/utils/getGeoLocation'
import { zodResolver } from '@hookform/resolvers/zod'
import Link from 'next/link'
import { useState } from 'react'
import { FormProvider, useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import { z } from 'zod'
import OtpVerificationModal from './OtpvarificationModal'

// Define validation schema with zod
const registerSchema = z.object({
  name: z
    .string()
    .min(2, { message: 'Name must be at least 2 characters' })
    .max(50, { message: 'Name cannot exceed 50 characters' })
    .refine(val => /^[a-zA-Z\u0900-\u0965\u0970-\u097F\s]*$/.test(val), {
      message: 'Name should only contain letters and single spaces'
    })
    .refine(val => !/\s{3,}/.test(val), {
      message: 'Name should not contain multiple consecutive spaces'
    }),
  email: z
    .string()
    .min(1, { message: 'Email is required' })
    .max(254, { message: 'Email cannot be longer than 254 characters' })
    .email({ message: 'Please enter a valid email address' }),
  password: z
    .string()
    .min(8, { message: 'Password must be at least 8 characters' })
    .regex(/[A-Z]/, { message: 'Password must contain at least one uppercase letter' })
    .regex(/[a-z]/, { message: 'Password must contain at least one lowercase letter' })
    .regex(/[0-9]/, { message: 'Password must contain at least one number' })
    .regex(/[^A-Za-z0-9]/, { message: 'Password must contain at least one special character' })
})

// Infer the type from the schema
type RegisterFormValues = z.infer<typeof registerSchema>

export default function RegisterForm({ role }: { role: 'buyer' | 'seller' }) {
  const [signupWihOtp, { isLoading: signUpWithOtpLoading }] = useSignupWithOtpMutation()
  const [user, setUser] = useState<{ name: string; email: string; password: string; role: 'buyer' | 'seller' } | null>(null)
  const [error, setError] = useState<any>(null)
  const [modalOpen, setModalOpen] = useState<boolean>(false)
  const [otpTimer, setOtpTimer] = useState<number>(0)
  const [isAgreed, setIsAgreed] = useState<boolean>(false)

  const methods = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: '',
      email: '',
      password: ''
    }
  })

  const {
    handleSubmit,
    formState: { errors },
    watch
  } = methods

  const onSubmit = async (data: RegisterFormValues) => {
    if (data) {
      setUser({ name: data.name, email: data.email, password: data.password, role: role })
    }

    try {
      const geolocation = await getGeoLocation()

      const response = await signupWihOtp({ data: { ...data, role }, headers: geolocation }).unwrap()

      if (response.message) {
        if (response?.validity) {
          const remainingMs = response.validity - Date.now()
          const otpDurationInSeconds = Math.floor(remainingMs / 1000)
          setOtpTimer(otpDurationInSeconds)
        }
        setModalOpen(true)
      }
    } catch (error: any) {
      const errorMessage = error?.data?.message || 'Something went wrong! Please try again.'
      toast.error(errorMessage)
      setError(error)
      console.error('Signup failed:', error)
    }
  }

  const passwordValue = watch('password')

  const passwordRequirements = [
    {
      test: /[A-Z]/.test(passwordValue || ''),
      text: 'At least one uppercase letter'
    },
    {
      test: /[a-z]/.test(passwordValue || ''),
      text: 'At least one lowercase letter'
    },
    {
      test: /[0-9]/.test(passwordValue || ''),
      text: 'At least one number'
    },
    {
      test: /[!@#$%^&*(),.?":{}|<>]/.test(passwordValue || ''),
      text: 'At least one special character'
    },
    {
      test: (passwordValue?.length || 0) >= 8,
      text: 'At least 8 characters'
    }
  ]

  return (
    <FormProvider {...methods}>
      <div className="mx-auto w-full max-w-md">
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4 p-4 sm:gap-5 sm:p-6" aria-label="Registration form">
          <div className="space-y-4">
            <div>
              <InputField
                name="name"
                type="text"
                label="Full Name"
                placeholder="Enter Your Full Name"
                className="w-full text-sm"
                required
                errorMessage={errors.name?.message}
              />
            </div>

            <div>
              <InputField
                name="email"
                type="email"
                label="Email"
                placeholder="Enter your email"
                className="w-full text-sm"
                required
                errorMessage={errors.email?.message}
              />
            </div>

            <div className="space-y-2">
              <InputField
                name="password"
                type="password"
                label="Password"
                placeholder="Enter your password"
                className="w-full text-sm"
                required
                helperText="Password must be at least 8 characters with uppercase, lowercase,special character, and numbers"
                errorMessage={errors.password?.message}
              />

              {/* Password requirements - always rendered but conditionally visible */}
              {/* <div
                className={`overflow-hidden rounded-md bg-gray-50 p-3 transition-opacity duration-200 ${
                  passwordValue ? 'opacity-100' : 'pointer-events-none opacity-0'
                }`}
                style={{
                  height: passwordValue ? 'auto' : '0',
                  padding: passwordValue ? '12px' : '0 12px',
                  marginTop: passwordValue ? '8px' : '0'
                }}
              >
                <p className="mb-2 text-xs font-medium text-gray-700">Password requirements:</p>
                <div className="grid grid-cols-1 gap-1 sm:grid-cols-2">
                  {passwordRequirements.map((requirement, index) => (
                    <div key={index} className={`flex items-center text-xs ${requirement.test ? 'text-green-600' : 'text-gray-500'}`}>
                      <span className={`mr-2 text-xs font-bold ${requirement.test ? 'text-green-600' : 'text-gray-400'}`}>
                        {requirement.test ? '✓' : '•'}
                      </span>
                      <span className="leading-tight">{requirement.text}</span>
                    </div>
                  ))}
                </div>
              </div> */}
            </div>
          </div>

          {/* Error message - always rendered but conditionally visible */}
          {error?.data?.message && (
            <div className="overflow-hidden rounded-md bg-red-50 p-3">
              <p className="text-sm text-red-600" role="alert">
                {error.data.message}
              </p>
            </div>
          )}

          {/* Terms and condition checkbox */}
          <div className="flex items-center space-x-2">
            <Checkbox
              className="rounded"
              id="is-agreed-terms-and-condition"
              checked={isAgreed}
              onCheckedChange={checked => setIsAgreed(checked as boolean)}
            />
            <Label htmlFor="is-agreed-terms-and-condition" className="cursor-pointer leading-5 md:leading-6">
              I agree to the{' '}
              <Link
                className="text-secondary font-medium underline transition duration-300 hover:no-underline"
                href={'/terms-and-conditions'}
                target="_blank"
              >
                Terms and Conditions
              </Link>{' '}
              and{' '}
              <Link
                target="_blank"
                className="text-secondary font-medium underline transition duration-300 hover:no-underline"
                href={'/privacy-policy'}
              >
                Privacy Policy
              </Link>
            </Label>
          </div>

          <div>
            <Button type="submit" disabled={!isAgreed || signUpWithOtpLoading} className="mt-2 w-full" size="lg">
              {signUpWithOtpLoading ? 'Registering...' : 'Register'}
            </Button>
          </div>
        </form>

        {/* Modal - conditionally rendered */}
        {user && modalOpen && (
          <OtpVerificationModal
            setIsAgreed={setIsAgreed}
            user={user}
            isOpen={modalOpen}
            setModalOpen={setModalOpen}
            otpTimer={otpTimer}
            setOtpTimer={setOtpTimer}
          />
        )}
      </div>
    </FormProvider>
  )
}
