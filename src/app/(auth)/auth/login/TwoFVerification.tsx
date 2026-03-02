'use client'

import { formatSeconds } from '@/components/Settings/two-factor-otp-modal'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { redirectByRole } from '@/lib/utils'
import { AppDispatch } from '@/store'
import { setCredentials } from '@/store/features/auth/authSlice'
import { useResendOtpVerifyMutation, useTwoFaOtpVerifyMutation } from '@/store/features/phoneVerification/pnVerificationApi'
import { AlertCircle, CheckCircle, Loader2, Phone, RefreshCw } from 'lucide-react'
import { useRouter } from 'next/navigation'
import type React from 'react'
import { useEffect, useRef, useState } from 'react'
import toast from 'react-hot-toast'
import { useDispatch } from 'react-redux'

export default function TwoFVerification({
  open,
  onClose,
  user,
  redirectPath
}: {
  open: boolean
  onClose: () => void
  user: any
  redirectPath?: string | null
}) {
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const [codeInputs, setCodeInputs] = useState(['', '', '', '', '', ''])
  const inputRefs = useRef<(HTMLInputElement | null)[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [resendDisabled, setResendDisabled] = useState(false)
  const [countdown, setCountdown] = useState(0)
  const [sendOtp, { isLoading: sendOtpLoading }] = useTwoFaOtpVerifyMutation()
  const [resendOtp, { isLoading: resendOtpLoading }] = useResendOtpVerifyMutation()
  const router = useRouter()

  const { replace } = useRouter()
  const dispatch = useDispatch<AppDispatch>()

  // Timer references to properly clean up intervals
  const timerRef = useRef<NodeJS.Timeout | null>(null)
  const resendTimerRef = useRef<NodeJS.Timeout | null>(null)

  // Clear all timers on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current)
        timerRef.current = null
      }
      if (resendTimerRef.current) {
        clearInterval(resendTimerRef.current)
        resendTimerRef.current = null
      }
    }
  }, [])

  // Handle modal open/close
  useEffect(() => {
    if (!open) {
      // Clear all timers when modal closes
      if (timerRef.current) {
        clearInterval(timerRef.current)
        timerRef.current = null
      }
      if (resendTimerRef.current) {
        clearInterval(resendTimerRef.current)
        resendTimerRef.current = null
      }

      // Reset states after animation
      setTimeout(() => {
        setCodeInputs(['', '', '', '', '', ''])
        setError('')
        setSuccess(false)
        setCountdown(0)
        setResendDisabled(false)
      }, 300)
    } else {
      // Focus on first input when dialog opens
      setTimeout(() => {
        inputRefs.current[0]?.focus()
      }, 100)
    }
  }, [open])

  // Handle initial timer setup based on user validity
  useEffect(() => {
    if (open && user?.validity) {
      const now = Date.now()
      const validity = Number(user.validity)

      if (validity > now) {
        const secondsLeft = Math.ceil((validity - now) / 1000)
        if (secondsLeft > 0) {
          startCountdownTimer(secondsLeft)
        }
      }
    }
  }, [open, user?.validity])

  const handleCodeChange = (index: number, value: string) => {
    if (!/^\d*$/.test(value)) return

    const newInputs = [...codeInputs]
    newInputs[index] = value
    setCodeInputs(newInputs)

    if (value && index < 5) inputRefs.current[index + 1]?.focus()
  }

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !codeInputs[index] && index > 0) {
      const newInputs = [...codeInputs]
      newInputs[index - 1] = ''
      setCodeInputs(newInputs)
      inputRefs.current[index - 1]?.focus()
    }
  }

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault()
    const data = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6)
    const newInputs = Array.from({ length: 6 }, (_, i) => data[i] || '')
    setCodeInputs(newInputs)

    const nextEmptyIndex = newInputs.findIndex(d => !d)
    inputRefs.current[nextEmptyIndex !== -1 ? nextEmptyIndex : 5]?.focus()
  }

  const handleVerify = async () => {
    const code = codeInputs.join('')
    if (code.length !== 6) {
      setError('Please enter all 6 digits')
      return
    }

    setError('') // Clear previous errors

    try {
      const response = await sendOtp({ otp: code }).unwrap()

      // Dispatch credentials to Redux store
      dispatch(setCredentials({ user: response }))

      // Use redirectByRole with redirectPath
      redirectByRole(response.user.role.name, true, redirectPath || undefined)

      setSuccess(true)
      setTimeout(onClose, 1500)
    } catch (err: any) {
      setError(err?.data?.message || 'Invalid verification code. Please try again.')
    }
  }

  // Unified countdown timer function
  const startCountdownTimer = (duration: number) => {
    // Clear any existing timer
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
    }, 1000) // ✅ Fixed: Use 1000ms instead of 2000ms
  }

  // Handle resend verification code
  const handleResendCode = async () => {
    if (resendDisabled || resendOtpLoading) return

    setIsLoading(true)
    try {
      const payloads = {
        data: '',
        type: 'TWO_FA'
      }
      const res = await resendOtp(payloads).unwrap()

      if (res?.message) {
        toast.success('Verification code sent successfully!')

        // Check if response has validity for countdown
        if (res.validity) {
          const now = Date.now()
          const validity = Number(res.validity)
          const secondsLeft = Math.ceil((validity - now) / 1000)
          if (secondsLeft > 0) {
            startCountdownTimer(secondsLeft)
          } else {
            startCountdownTimer(60) // Fallback to 60 seconds
          }
        } else {
          startCountdownTimer(60) // Default 60 seconds countdown
        }

        // Clear the current OTP inputs
        setCodeInputs(['', '', '', '', '', ''])
        setError('')

        // Focus on first input
        setTimeout(() => {
          inputRefs.current[0]?.focus()
        }, 100)
      }
    } catch (error: any) {
      toast.error(error?.data?.message || 'Failed to send verification code. Please try again.')
      // Still start countdown even on error to prevent spam
      startCountdownTimer(30) // Shorter countdown on error
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="rounded-2xl p-6 sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center text-xl font-semibold">
            {success ? (
              <>
                <CheckCircle className="mr-2 h-5 w-5 text-green-500" />
                Verification Successful
              </>
            ) : (
              <>
                <Phone className="text-primary mr-2 h-5 w-5" />
                Two-Factor Authentication
              </>
            )}
          </DialogTitle>
        </DialogHeader>

        {error && (
          <Alert variant="destructive" className="mt-2">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {success && (
          <div className="mt-8 text-center">
            {/* Icon container */}
            <div className="from-primary to-secondary mx-auto mb-3 flex size-14 items-center justify-center rounded-full bg-linear-to-br shadow-md">
              <CheckCircle className="size-6 text-white" />
            </div>

            {/* Title + description */}
            <h3 className="text-xl font-bold text-gray-700">OTP Verification Successful</h3>
            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-gray-600">
              Your phone number has been successfully verified. You can now securely access all features of your account with added
              protection.
            </p>

            {/* Optional CTA */}
            <div className="mt-6">
              <button
                onClick={() => onClose()}
                className="rounded-lg bg-green-600 px-6 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-green-700"
              >
                Go to Dashboard
              </button>
            </div>
          </div>
        )}

        {!success && (
          <div className="mt-4 space-y-4">
            {/* Display phone number where code was sent */}
            <div className="rounded-lg bg-gray-50 p-3 text-center">
              <p className="text-sm text-gray-600">Verification code sent to</p>
              <p className="font-medium text-gray-900">{user?.otpSentTo || ''}</p>
            </div>

            <div className="space-y-2">
              <Label>Enter 6-digit Code</Label>
              <div className="flex justify-between gap-2 pt-1">
                {codeInputs.map((digit, index) => (
                  <Input
                    key={index}
                    ref={el => {
                      inputRefs.current[index] = el
                    }}
                    className="size-9 p-0! text-center text-lg font-medium md:size-12"
                    value={digit}
                    maxLength={1}
                    onChange={e => handleCodeChange(index, e.target.value)}
                    onKeyDown={e => handleKeyDown(index, e)}
                    onPaste={index === 0 ? handlePaste : undefined}
                  />
                ))}
              </div>
            </div>

            <Button className="mt-4 w-full" onClick={handleVerify} disabled={sendOtpLoading || codeInputs.some(d => !d)}>
              {sendOtpLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Verifying...
                </>
              ) : (
                'Verify'
              )}
            </Button>

            <div className="flex items-center justify-end">
              <button
                type="button"
                onClick={handleResendCode}
                disabled={resendDisabled || resendOtpLoading}
                className={`flex items-center text-xs ${
                  resendDisabled || resendOtpLoading ? 'cursor-not-allowed text-gray-400' : 'text-primary cursor-pointer hover:underline'
                }`}
              >
                <RefreshCw className={`mr-1 h-3 w-3 ${resendOtpLoading || isLoading ? 'animate-spin' : ''}`} />
                {resendDisabled ? `Resend code in ${formatSeconds(countdown)}` : 'Resend code'}
              </button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
