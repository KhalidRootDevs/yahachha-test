'use client'

import { formatSeconds } from '@/components/Settings/two-factor-otp-modal'
import { Button } from '@/components/ui/button'
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { InputOTP, InputOTPGroup, InputOTPSlot } from '@/components/ui/input-otp'
import { Label } from '@/components/ui/label'
import { cn } from '@/lib/utils'
import type { AppDispatch } from '@/store'
import { setCredentials } from '@/store/features/auth/authSlice'
import { useSignupWithOtpMutation, useVerifyOtpMutation } from '@/store/features/user/userApi'
import { getGeoLocation } from '@/utils/getGeoLocation'
import { AlertCircle, CheckCircle, Edit2, Loader2, Mail, RefreshCw, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { useDispatch } from 'react-redux'

type VerificationState = 'idle' | 'verifying' | 'success' | 'error'

interface OtpVerificationModalProps {
  isOpen?: boolean
  onOpenChange?: (open: boolean) => void
  onCancel?: () => void
  setModalOpen: (open: boolean) => void
  onEmailEdit?: (newEmail: string) => void
  user: {
    name: string
    email: string
    password: string
    role: 'buyer' | 'seller'
  }
  otpTimer?: number
  setOtpTimer?: any
  setIsAgreed?: any
}

export default function OtpVerificationModal({
  isOpen: controlledOpen,
  onOpenChange: controlledOnOpenChange,
  onCancel,
  onEmailEdit,
  user,
  setModalOpen,
  otpTimer,
  setOtpTimer,
  setIsAgreed
}: OtpVerificationModalProps) {
  const [internalOpen, setInternalOpen] = useState(false)
  const [otp, setOtp] = useState('')
  const [verificationState, setVerificationState] = useState<VerificationState>('idle')
  const [error, setError] = useState<any>('')
  const [countdown, setCountdown] = useState(otpTimer)
  const [isEditingEmail, setIsEditingEmail] = useState(false)
  const [editedEmail, setEditedEmail] = useState(user?.email || '')
  const [currentEmail, setCurrentEmail] = useState(user?.email || '')
  const [verifyOtp, { isLoading: verifyOtpLoading }] = useVerifyOtpMutation()

  const isOpen = controlledOpen !== undefined ? controlledOpen : internalOpen
  const setIsOpen = controlledOnOpenChange || setInternalOpen

  // const { push } = useRouter()
  const dispatch = useDispatch<AppDispatch>()
  const [signupWihOtp, { isLoading: signUpWithOtpLoading }] = useSignupWithOtpMutation()

  const handleVerify = async () => {
    if (otp.length !== 6) return

    try {
      const geolocation = await getGeoLocation()
      const response = await verifyOtp({ otp: otp, headers: geolocation }).unwrap()

      if (response.user.role.name === 'seller') {
        toast.success('Welcome! You are successfully registered.')
        setVerificationState('success')
        setIsAgreed(false)
        setIsOpen(false)
        dispatch(setCredentials({ user: response }))
        // push('/seller/find-work')
        window.location.href = '/seller/find-work'
      } else {
        toast.success('Welcome! You are successfully registered.')
        setVerificationState('success')
        setIsAgreed(false)
        setIsOpen(false)
        dispatch(setCredentials({ user: response }))
        window.location.href = '/buyer/welcome'
        // push('/buyer/welcome')
      }
    } catch (error) {
      setVerificationState('error')
      setError(error)
    }
  }

  useEffect(() => {
    let timer: NodeJS.Timeout

    if (otpTimer! > 0) {
      timer = setInterval(() => {
        setCountdown(prev => {
          if (prev! <= 1) {
            clearInterval(timer)
            return 0
          }
          return prev! - 1
        })
      }, 1000)
    }

    return () => {
      if (timer) clearInterval(timer)
    }
  }, [countdown])

  useEffect(() => {
    setCurrentEmail(user?.email || '')
    setEditedEmail(user?.email || '')
  }, [user?.email])

  const handleResend = async () => {
    try {
      const geolocation = await getGeoLocation()
      const userToResend = { ...user, email: currentEmail }
      const response = await signupWihOtp({ data: userToResend, headers: geolocation }).unwrap()

      if (response.message) {
        setCountdown(setOtpTimer)
        toast.success('OTP resent successfully! Please check your email')
      }
    } catch (error: any) {
      const errorMessage = error?.data?.message || 'Something went wrong! Please try again.'
      toast.error(errorMessage)
      console.error('Resend OTP failed:', error)
    }
  }

  const handleCancel = () => {
    setModalOpen(false)
    resetModal()
    onCancel?.()
  }

  const handleEmailEdit = () => {
    setIsEditingEmail(true)
    setEditedEmail(user?.email || '')
  }

  const handleEmailSave = async () => {
    if (editedEmail.trim() && editedEmail !== currentEmail) {
      try {
        const userToResend = { ...user, email: editedEmail }
        const geolocation = await getGeoLocation()

        const response = await signupWihOtp({ data: userToResend, headers: geolocation }).unwrap()

        if (response.message) {
          const remainingMs = response.validity - Date.now()
          const otpDurationInSeconds = Math.floor(remainingMs / 1000)
          setCountdown(otpDurationInSeconds)
          setCurrentEmail(editedEmail) // Update current email
          setIsEditingEmail(false)
          onEmailEdit?.(editedEmail)
          toast.success('OTP sent to your new email address!')
        }
      } catch (error: any) {
        const errorMessage = error?.data?.message || 'Something went wrong! Please try again.'
        toast.error(errorMessage)
        console.error('Email update failed:', error)
      }
    } else {
      setIsEditingEmail(false)
    }
  }

  const handleEmailCancel = () => {
    setIsEditingEmail(false)
    setEditedEmail(user?.email || '')
  }

  const resetModal = () => {
    setOtp('')
    setVerificationState('idle')
    setCountdown(0)
    setIsEditingEmail(false)
    setCurrentEmail(user?.email || '')
    setEditedEmail(user?.email || '')
  }

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      // Don't call handleCancel here to avoid recursion
      setIsOpen(false)
      onCancel?.()
    } else {
      setIsOpen(open)
    }
  }

  return (
    <>
      <Dialog open={isOpen} onOpenChange={handleOpenChange}>
        <DialogContent
          hideCloseBtn={true}
          className="overflow-hidden border-0 bg-linear-to-br from-slate-50 to-white p-0 shadow-2xl sm:max-w-[480px]"
        >
          {/* Header Section */}
          <div className="from-primary to-primary/60 relative bg-linear-to-r px-2.5 py-8 text-white sm:px-6">
            {/* Close/Cancel Button */}
            <Button
              variant="ghost"
              size="icon"
              onClick={() => handleCancel()}
              className="absolute top-4 right-4 h-8 w-8 rounded-full bg-white/20 text-white hover:bg-white/30"
            >
              <X className="h-4 w-4" />
            </Button>

            <DialogHeader className="space-y-3">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-white/20 backdrop-blur-sm">
                {verificationState === 'success' ? (
                  <CheckCircle className="h-8 w-8 text-green-300" />
                ) : verificationState === 'error' ? (
                  <AlertCircle className="h-8 w-8 text-red-300" />
                ) : (
                  <Mail className="h-8 w-8" />
                )}
              </div>

              <DialogTitle className="text-center text-2xl font-bold">
                {verificationState === 'success' ? 'Verification Successful!' : 'Verify Your Identity'}
              </DialogTitle>

              <DialogDescription className="text-center text-base text-blue-100">
                {verificationState === 'success'
                  ? 'Your account has been successfully verified.'
                  : `We've sent a 6-digit verification code to your email.`}
              </DialogDescription>
            </DialogHeader>
          </div>

          {/* Content Section */}
          <div className="space-y-6 px-2.5 py-8 sm:px-6">
            {verificationState !== 'success' && (
              <>
                {/* Email Section */}
                <div className="space-y-3">
                  {isEditingEmail ? (
                    <div className="space-y-3">
                      <Label htmlFor="email-edit" className="text-sm font-semibold text-slate-700">
                        Edit Email Address
                      </Label>
                      <div className="my-2 flex flex-col gap-2">
                        <div className="flex w-full flex-col gap-2 sm:flex-row">
                          <Input
                            id="email-edit"
                            type="email"
                            value={editedEmail}
                            onChange={e => setEditedEmail(e.target.value)}
                            className={cn('px-3', editedEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(editedEmail) && 'border-red-400')}
                            placeholder="Enter a valid email address"
                            wrapperClass="w-full flex-1"
                            autoFocus
                          />
                          <Button
                            onClick={handleEmailSave}
                            disabled={!editedEmail.trim() || signUpWithOtpLoading || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(editedEmail)}
                            className="w-full rounded-lg sm:w-auto"
                          >
                            {signUpWithOtpLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Save'}
                          </Button>
                          <DialogFooter className="w-full sm:w-auto sm:justify-start">
                            <DialogClose asChild>
                              <Button onClick={handleEmailCancel} type="button" variant="secondary" className="w-full rounded-lg sm:w-auto">
                                Close
                              </Button>
                            </DialogClose>
                          </DialogFooter>
                        </div>
                        {editedEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(editedEmail) && (
                          <span className="pl-1 text-xs text-red-500">Please enter a valid email address.</span>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center gap-3 rounded-lg bg-slate-50 p-3">
                      <Mail className="h-5 w-5 text-slate-600" />
                      <span className="flex-1 text-sm font-medium text-slate-700">{currentEmail}</span>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={handleEmailEdit}
                        className="h-auto p-1 text-blue-600 hover:bg-blue-50 hover:text-blue-700"
                      >
                        <Edit2 className="h-4 w-4" />
                      </Button>
                    </div>
                  )}
                </div>

                {!isEditingEmail && (
                  <>
                    {/* OTP Input */}
                    <div className="space-y-4">
                      <div className="flex flex-col items-center justify-center text-center">
                        <label className="mb-4 block text-sm font-semibold text-slate-700">Enter Verification Code</label>
                        <InputOTP
                          maxLength={6}
                          value={otp}
                          onChange={value => {
                            ;(setOtp(value), setVerificationState('idle'))
                          }}
                          disabled={verificationState === 'verifying'}
                        >
                          <InputOTPGroup className="gap-1 sm:gap-3">
                            {[0, 1, 2, 3, 4, 5].map(index => (
                              <InputOTPSlot
                                key={index}
                                index={index}
                                className={cn(
                                  'size-[36px] rounded-md border-2 text-lg font-bold transition-all duration-200 min-[350px]:size-12 min-[350px]:rounded-xl',
                                  verificationState === 'error' && 'border-red-300 bg-red-50',
                                  'focus:border-blue-500 focus:ring-2 focus:ring-blue-200'
                                )}
                              />
                            ))}
                          </InputOTPGroup>
                        </InputOTP>
                      </div>

                      {/* Error Message */}
                      {verificationState === 'error' && (
                        <div className="flex items-center justify-center gap-2 rounded-lg bg-red-50 p-3 text-sm text-red-600">
                          <AlertCircle className="h-4 w-4" />
                          <span> {error?.data?.message || 'Invalid verification code. Please try again.'}</span>
                        </div>
                      )}
                    </div>

                    {/* Action Buttons */}
                    <div className="space-y-4">
                      <div className="flex gap-3">
                        <Button variant="outline" onClick={handleCancel} className="h-12 flex-1 rounded-xl bg-transparent">
                          Cancel
                        </Button>
                        <Button
                          onClick={handleVerify}
                          disabled={otp.length !== 6 || verificationState === 'verifying'}
                          className="h-12 flex-1 rounded-xl"
                        >
                          {verificationState === 'verifying' ? (
                            <>
                              <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                              Verifying...
                            </>
                          ) : (
                            'Verify Code'
                          )}
                        </Button>
                      </div>

                      {/* Resend Button */}
                      <div className="flex items-center justify-center gap-2 text-center">
                        <span className="text-sm text-slate-600">Didn't receive the code? </span>
                        <Button
                          variant="ghost"
                          onClick={handleResend}
                          disabled={countdown! > 0 || signUpWithOtpLoading}
                          className="h-auto p-0 font-semibold text-blue-600 hover:bg-transparent hover:text-blue-700"
                        >
                          {countdown! > 0 ? (
                            <span className="flex items-center gap-1 text-sm">
                              <RefreshCw className="h-3 w-3" />
                              Resend in {formatSeconds(countdown!)}
                            </span>
                          ) : signUpWithOtpLoading ? (
                            <span className="flex items-center gap-1 text-sm">
                              <Loader2 className="h-3 w-3 animate-spin" />
                              Sending...
                            </span>
                          ) : (
                            'Resend Code'
                          )}
                        </Button>
                      </div>
                    </div>
                  </>
                )}
              </>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}
