'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { CheckCircle2, Lock, Mail, RefreshCw } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Controller, FormProvider, useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import { z } from 'zod'

import InputField from '@/components/custom/input'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'

import { formatSeconds } from '@/components/Settings/two-factor-otp-modal'
import { InputOTP, InputOTPGroup, InputOTPSlot } from '@/components/ui/input-otp'
import { cn } from '@/lib/utils'
import { useRequestPasswordResetMutation, useResetPasswordMutation, useSubmitOTPMutation } from '@/store/features/auth/forgetPassApi'

// Step 1: Email validation schema
const emailSchema = z.object({
  email: z.string().min(1, { message: 'Email is required' }).email({ message: 'Please enter a valid email address' })
})

// Step 2: Verification code schema
const verificationSchema = z.object({
  code: z.string().min(6, { message: 'Verification code must be at least 6 characters' })
})

// Step 3: New password schema
const passwordSchema = z
  .object({
    password: z.string().min(8, { message: 'Password must be at least 8 characters' }),
    confirmPassword: z.string().min(8, { message: 'Confirm password is required' })
  })
  .refine(data => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword']
  })

type EmailFormValues = z.infer<typeof emailSchema>
type VerificationFormValues = z.infer<typeof verificationSchema>
type PasswordFormValues = z.infer<typeof passwordSchema>

interface ForgotPasswordModalProps {
  isOpen: boolean
  onClose: () => void
}
type VerificationState = 'idle' | 'verifying' | 'success' | 'error'

export default function ForgotPasswordModal({ isOpen, onClose }: ForgotPasswordModalProps) {
  const [step, setStep] = useState<1 | 2 | 3>(1)
  const [email, setEmail] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [userOtp, setUserOtp] = useState<string | null>()
  const [resendDisabled, setResendDisabled] = useState(false)
  const [countdown, setCountdown] = useState(0)
  const [sendVerificationCode, { isLoading: sendCodeLoading }] = useRequestPasswordResetMutation()
  const [verifyCode, { isLoading: codeLoading }] = useSubmitOTPMutation()
  const [resetPassword, { isLoading: passLoading }] = useResetPasswordMutation()
  // otp input states==>
  const timerRef = useRef<NodeJS.Timeout | null>(null)
  const [otp, setOtp] = useState('')
  const [verificationState, setVerificationState] = useState<VerificationState>('idle')
  // Email form
  const emailMethods = useForm<EmailFormValues>({
    resolver: zodResolver(emailSchema),
    defaultValues: {
      email: ''
    }
  })

  // Verification code form
  const verificationMethods = useForm<VerificationFormValues>({
    resolver: zodResolver(verificationSchema),
    defaultValues: {
      code: ''
    }
  })

  // New password form
  const passwordMethods = useForm<PasswordFormValues>({
    resolver: zodResolver(passwordSchema),
    defaultValues: {
      password: '',
      confirmPassword: ''
    }
  })

  // Handle email submission ------email submit

  const handleEmailSubmit = async (data: EmailFormValues) => {
    setIsLoading(true)
    try {
      setEmail(data.email)

      if (data.email) {
        const res = await sendVerificationCode({ email: data.email }).unwrap()

        if (res?.message) {
          toast.success('Verification code sent to your email')
          if (res?.validity) {
            const remainingMs = res.validity - Date.now()
            const otpDurationInSeconds = Math.floor(remainingMs / 1000)
            if (otpDurationInSeconds > 0) {
              startResendCountdown(otpDurationInSeconds)
            }
          }
          setStep(2)
        }
      }
    } catch (error: any) {
      toast.error(error?.data?.message || 'Failed to send verification code. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  // Handle verification code submission -------opt code submit
  const handleVerificationSubmit = async (data: VerificationFormValues) => {
    setIsLoading(true)
    try {
      const res = await verifyCode({ otp: data.code }).unwrap()
      if (res?.message) {
        setUserOtp(data.code)
        toast.success('Verification code validated')
        setStep(3)
      }
    } catch (error: any) {
      toast.error(error?.data?.message || 'Invalid verification code. Please try again.')
      console.error('Error verifying code:', error)
    } finally {
      setIsLoading(false)
    }
  }

  // Handle password reset submission ------------new password submit
  const handlePasswordSubmit = async (data: PasswordFormValues) => {
    setIsLoading(true)
    try {
      const res = await resetPassword({ password: data.confirmPassword, otp: userOtp || '' }).unwrap()
      if (res?.message) {
        toast.success('Password reset successfully')
        resetAndClose()
      }
    } catch (error: any) {
      toast.error(error?.data?.message || 'Failed to reset password. Please try again.')
      console.error('Error resetting password:', error)
    } finally {
      setIsLoading(false)
    }
  }

  // Reset state and close modal
  const resetAndClose = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current)
      timerRef.current = null
    }

    setStep(1)
    setEmail('')
    setCountdown(0)
    setResendDisabled(false)

    emailMethods.reset()
    verificationMethods.reset()
    passwordMethods.reset()
    onClose()
  }

  // Start countdown for resend button
  const startResendCountdown = (duration: number) => {
    if (timerRef.current) {
      clearInterval(timerRef.current)
      timerRef.current = null
    }

    setResendDisabled(true)
    setCountdown(duration)

    timerRef.current = setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) {
          if (timerRef.current) {
            clearInterval(timerRef.current)
            timerRef.current = null
          }
          setResendDisabled(false)
          return 0
        }
        return prev - 1
      })
    }, 1000) // Fixed: 1000ms instead of 2000ms
  }

  // Handle resend verification code
  const handleResendCode = async () => {
    if (resendDisabled) return
    setIsLoading(true)
    try {
      if (email) {
        const res = await sendVerificationCode({ email: email }).unwrap()
        if (res?.message) {
          toast.success('Verification code sent to your email')
          if (res?.validity) {
            const remainingMs = res.validity - Date.now()
            const otpDurationInSeconds = Math.floor(remainingMs / 1000)
            if (otpDurationInSeconds > 0) {
              startResendCountdown(otpDurationInSeconds)
            }
          }
          verificationMethods.reset({ code: '' })
        }
      }
    } catch (error: any) {
      toast.error(error?.data?.message || 'Failed to send verification code. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  // Check password strength
  const checkPasswordStrength = (password: string) => {
    let strength = 0

    // Length check
    if (password.length >= 8) strength += 25

    // Contains uppercase
    if (/[A-Z]/.test(password)) strength += 25

    // Contains lowercase
    if (/[a-z]/.test(password)) strength += 25

    // Contains numbers or special chars
    if (/[0-9!@#$%^&*(),.?":{}|<>]/.test(password)) strength += 25
  }

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current)
        timerRef.current = null
      }
    }
  }, [])

  useEffect(() => {
    if (!isOpen) {
      if (timerRef.current) {
        clearInterval(timerRef.current)
        timerRef.current = null
      }
      setCountdown(0)
      setResendDisabled(false)
    }
  }, [isOpen])
  return (
    <Dialog open={isOpen} onOpenChange={open => !open && resetAndClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-center text-xl font-bold">
            {step === 1 && 'Forgot Password'}
            {step === 2 && 'Verify Your Email'}
            {step === 3 && 'Reset Your Password'}
          </DialogTitle>
        </DialogHeader>

        {/* Progress Steps */}
        <div className="mb-4 flex w-full items-center justify-between px-2">
          <div className="flex flex-1 flex-col items-center">
            <div className={`flex h-8 w-8 items-center justify-center rounded-full ${step >= 1 ? 'bg-primary text-white' : 'bg-gray-200'}`}>
              1
            </div>
            <span className="mt-1 text-xs">Email</span>
          </div>
          <div className={`h-1 flex-1 ${step >= 2 ? 'bg-primary' : 'bg-gray-200'}`} />
          <div className="flex flex-1 flex-col items-center">
            <div className={`flex h-8 w-8 items-center justify-center rounded-full ${step >= 2 ? 'bg-primary text-white' : 'bg-gray-200'}`}>
              2
            </div>
            <span className="mt-1 text-xs">Verify</span>
          </div>
          <div className={`h-1 flex-1 ${step >= 3 ? 'bg-primary' : 'bg-gray-200'}`} />
          <div className="flex flex-1 flex-col items-center">
            <div className={`flex h-8 w-8 items-center justify-center rounded-full ${step >= 3 ? 'bg-primary text-white' : 'bg-gray-200'}`}>
              3
            </div>
            <span className="mt-1 text-xs">Reset</span>
          </div>
        </div>

        <div className="mt-4">
          {/* Step 1: Email Form */}
          {step === 1 && (
            <FormProvider {...emailMethods}>
              <form onSubmit={emailMethods.handleSubmit(handleEmailSubmit)} className="space-y-4">
                <div className="rounded-lg bg-blue-50 p-4 text-sm text-blue-800">
                  <p>Enter your email address and we'll send you a verification code to reset your password.</p>
                </div>
                <InputField
                  name="email"
                  type="email"
                  label="Email"
                  placeholder="Enter your email"
                  className="w-full"
                  iconClass="text-gray-400"
                  icon={<Mail className="h-4 w-4 sm:h-5 sm:w-5" />}
                  required
                  errorMessage={emailMethods.formState.errors.email?.message}
                />
                <Button
                  type="submit"
                  disabled={sendCodeLoading}
                  className="bg-primary hover:bg-primary/90 mt-2 h-10 w-full text-sm text-white transition-all sm:h-11 sm:text-base"
                >
                  {sendCodeLoading ? 'Sending...' : 'Send Verification Code'}
                </Button>
              </form>
            </FormProvider>
          )}

          {/* Step 2: Verification Code Form */}
          {step === 2 && (
            <FormProvider {...verificationMethods}>
              <form onSubmit={verificationMethods.handleSubmit(handleVerificationSubmit)} className="space-y-4">
                <div className="rounded-lg bg-blue-50 p-4 text-sm text-blue-800">
                  <p>
                    We've sent a verification code to <span className="font-medium">{email}</span>. Please enter the code below.
                  </p>
                </div>
                {/* <InputField
                  name="code"
                  type="text"
                  label="Verification Code"
                  placeholder="Enter verification code"
                  className="w-full"
                  iconClass="text-gray-400"
                  icon={<KeyRound className="h-4 w-4 sm:h-5 sm:w-5" />}
                  required
                  errorMessage={verificationMethods.formState.errors.code?.message}
                /> */}

                <div className="flex flex-col items-center justify-center text-center">
                  <label className="mb-4 block text-sm font-semibold text-slate-700">Enter Verification Code</label>
                  <Controller
                    name="code"
                    control={verificationMethods.control}
                    defaultValue=""
                    render={({ field }) => (
                      <InputOTP
                        maxLength={6}
                        value={field.value}
                        onChange={value => {
                          field.onChange(value)
                          setVerificationState('idle')
                        }}
                        disabled={verificationState === 'verifying'}
                      >
                        <InputOTPGroup className="gap-3">
                          {[0, 1, 2, 3, 4, 5].map(index => (
                            <InputOTPSlot
                              key={index}
                              index={index}
                              className={cn(
                                'h-12 w-12 rounded-xl border-2 text-lg font-bold transition-all duration-200',
                                verificationState === 'error' && 'border-red-300 bg-red-50',
                                'focus:border-blue-500 focus:ring-2 focus:ring-blue-200'
                              )}
                            />
                          ))}
                        </InputOTPGroup>
                      </InputOTP>
                    )}
                  />
                </div>
                {/* Resend code option */}
                <div className="flex items-center justify-end">
                  <button
                    type="button"
                    onClick={handleResendCode}
                    disabled={resendDisabled}
                    className={`flex items-center text-xs ${resendDisabled ? 'text-gray-400' : 'text-primary hover:underline'}`}
                  >
                    <RefreshCw className="mr-1 h-3 w-3" />
                    {resendDisabled ? `Resend code in ${formatSeconds(countdown)}` : 'Resend code'}
                  </button>
                </div>

                <div className="flex w-full gap-3">
                  <Button
                    type="submit"
                    disabled={isLoading}
                    className="bg-primary hover:bg-primary/90 h-10 flex-1 text-sm text-white transition-all sm:h-11 sm:text-base"
                  >
                    {codeLoading ? 'Verifying...' : 'Verify Code'}
                  </Button>
                </div>
              </form>
            </FormProvider>
          )}

          {/* Step 3: New Password Form */}
          {step === 3 && (
            <FormProvider {...passwordMethods}>
              <form onSubmit={passwordMethods.handleSubmit(handlePasswordSubmit)} className="space-y-4">
                <div className="rounded-lg bg-green-50 p-4 text-sm text-green-800">
                  <div className="flex items-center">
                    <CheckCircle2 className="mr-2 h-5 w-5" />
                    <p>Verification successful! Create a new password for your account.</p>
                  </div>
                </div>

                <InputField
                  name="password"
                  type="password"
                  label="New Password"
                  placeholder="Enter new password"
                  className="w-full"
                  iconClass="text-gray-400"
                  icon={<Lock className="h-4 w-4 sm:h-5 sm:w-5" />}
                  required
                  errorMessage={passwordMethods.formState.errors.password?.message}
                  onChange={e => checkPasswordStrength(e.target.value)}
                />

                {/* Password strength meter */}
                {passwordMethods.watch('password') && (
                  <div className="space-y-1">
                    {/* Password requirements */}
                    <ul className="mt-2 space-y-1 text-xs text-gray-500">
                      <li className={`flex items-center ${/[A-Z]/.test(passwordMethods.watch('password')) ? 'text-green-600' : ''}`}>
                        <span className={`mr-1 text-xs ${/[A-Z]/.test(passwordMethods.watch('password')) ? 'text-green-600' : ''}`}>
                          {/[A-Z]/.test(passwordMethods.watch('password')) ? '✓' : '•'}
                        </span>
                        At least one uppercase letter
                      </li>
                      <li className={`flex items-center ${/[a-z]/.test(passwordMethods.watch('password')) ? 'text-green-600' : ''}`}>
                        <span className={`mr-1 text-xs ${/[a-z]/.test(passwordMethods.watch('password')) ? 'text-green-600' : ''}`}>
                          {/[a-z]/.test(passwordMethods.watch('password')) ? '✓' : '•'}
                        </span>
                        At least one lowercase letter
                      </li>
                      <li
                        className={`flex items-center ${/[0-9!@#$%^&*(),.?":{}|<>]/.test(passwordMethods.watch('password')) ? 'text-green-600' : ''}`}
                      >
                        <span
                          className={`mr-1 text-xs ${/[0-9!@#$%^&*(),.?":{}|<>]/.test(passwordMethods.watch('password')) ? 'text-green-600' : ''}`}
                        >
                          {/[0-9!@#$%^&*(),.?":{}|<>]/.test(passwordMethods.watch('password')) ? '✓' : '•'}
                        </span>
                        At least one number or special character
                      </li>
                      <li className={`flex items-center ${passwordMethods.watch('password')?.length >= 8 ? 'text-green-600' : ''}`}>
                        <span className={`mr-1 text-xs ${passwordMethods.watch('password')?.length >= 8 ? 'text-green-600' : ''}`}>
                          {passwordMethods.watch('password')?.length >= 8 ? '✓' : '•'}
                        </span>
                        At least 8 characters
                      </li>
                    </ul>
                  </div>
                )}

                <InputField
                  name="confirmPassword"
                  type="password"
                  label="Confirm Password"
                  placeholder="Confirm new password"
                  className="w-full"
                  iconClass="text-gray-400"
                  icon={<Lock className="h-4 w-4 sm:h-5 sm:w-5" />}
                  required
                  errorMessage={passwordMethods.formState.errors.confirmPassword?.message}
                />

                <div className="flex gap-3">
                  <Button
                    type="submit"
                    disabled={isLoading}
                    className="bg-primary hover:bg-primary/90 h-10 flex-1 text-sm text-white transition-all sm:h-11 sm:text-base"
                  >
                    {passLoading ? 'Resetting...' : 'Reset Password'}
                  </Button>
                </div>
              </form>
            </FormProvider>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
