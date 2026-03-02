'use client'

import { useRequestEmailChangeMutation, useVerifyEmailChangeMutation } from '@/store/features/user/userApi'
import { AlertCircle, CheckCircle, Loader2, Mail, RefreshCw } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import toast from 'react-hot-toast'
import { Alert, AlertDescription } from '../ui/alert'
import { Button } from '../ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../ui/dialog'
import { Input } from '../ui/input'
import { Label } from '../ui/label'

export function formatSeconds(seconds: number): string {
  const mins = Math.floor(seconds / 60)
  const secs = seconds % 60
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
}

interface EmailOtpVerificationModalProps {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  email: string
  onSuccess: () => void
  onCancel: () => void
}

const COUNTDOWN_TIME = 30

export default function EmailOtpVerificationModal({ isOpen, onOpenChange, email, onSuccess, onCancel }: EmailOtpVerificationModalProps) {
  // Form states
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const [codeInputs, setCodeInputs] = useState(['', '', '', '', '', ''])
  const inputRefs = useRef<(HTMLInputElement | null)[]>([])

  // Timer states
  const [resendDisabled, setResendDisabled] = useState(false)
  const [countdown, setCountdown] = useState(0)
  const timerRef = useRef<NodeJS.Timeout | null>(null)

  // API hooks
  const [verifyEmailChange, { isLoading: verifyOtpLoading }] = useVerifyEmailChangeMutation()
  const [resendEmail, { isLoading: isResending }] = useRequestEmailChangeMutation()

  // Cleanup timers
  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current)
      }
    }
  }, [])

  // Handle modal state changes
  useEffect(() => {
    if (!isOpen) {
      // Clear timer when modal closes
      if (timerRef.current) {
        clearInterval(timerRef.current)
        timerRef.current = null
      }

      // Reset states with delay for smooth animation
      const timeoutId = setTimeout(() => {
        resetModalState()
      }, 300)

      return () => clearTimeout(timeoutId)
    } else {
      // Focus first input when modal opens
      setTimeout(() => {
        inputRefs.current[0]?.focus()
      }, 100)
    }
  }, [isOpen])

  // Setup initial countdown timer
  useEffect(() => {
    if (isOpen) {
      startCountdownTimer(COUNTDOWN_TIME)
    }
  }, [isOpen])

  // Reset modal state
  const resetModalState = () => {
    setCodeInputs(['', '', '', '', '', ''])
    setError('')
    setSuccess(false)
    setCountdown(0)
    setResendDisabled(false)
  }

  // Start countdown timer
  const startCountdownTimer = (duration: number) => {
    if (timerRef.current) {
      clearInterval(timerRef.current)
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
    }, 1000)
  }

  // Handle code input changes
  const handleCodeChange = (index: number, value: string) => {
    // Only allow digits
    if (!/^\d*$/.test(value)) return

    const newInputs = [...codeInputs]
    newInputs[index] = value
    setCodeInputs(newInputs)

    // Auto-focus next input
    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus()
    }

    // Clear error when user starts typing
    if (error) setError('')
  }

  // Handle keyboard navigation
  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !codeInputs[index] && index > 0) {
      const newInputs = [...codeInputs]
      newInputs[index - 1] = ''
      setCodeInputs(newInputs)
      inputRefs.current[index - 1]?.focus()
    }
  }

  // Handle paste
  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault()
    const pastedData = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6)
    const newInputs = Array.from({ length: 6 }, (_, i) => pastedData[i] || '')
    setCodeInputs(newInputs)

    // Focus appropriate input after paste
    const nextEmptyIndex = newInputs.findIndex(digit => !digit)
    const focusIndex = nextEmptyIndex !== -1 ? nextEmptyIndex : 5
    inputRefs.current[focusIndex]?.focus()

    // Clear error
    if (error) setError('')
  }

  // Handle OTP verification
  const handleVerify = async () => {
    const code = codeInputs.join('')

    if (code.length !== 6) {
      setError('Please enter all 6 digits')
      inputRefs.current[0]?.focus()
      return
    }

    setError('')

    try {
      await verifyEmailChange({ email, otp: code }).unwrap()
      setSuccess(true)
      toast.success('Email changed successfully!')

      // Close modal after showing success
      setTimeout(() => {
        onSuccess()
      }, 1500)
    } catch (err: any) {
      const errorMessage = err?.data?.message || 'Invalid verification code. Please try again.'
      setError(errorMessage)

      // Clear inputs and focus first input
      setCodeInputs(['', '', '', '', '', ''])
      setTimeout(() => {
        inputRefs.current[0]?.focus()
      }, 100)
    }
  }

  // Handle resend code
  const handleResendCode = async () => {
    if (resendDisabled || isResending) return

    try {
      await resendEmail({ email }).unwrap()
      toast.success('New verification code sent!')

      // Setup countdown timer
      startCountdownTimer(COUNTDOWN_TIME)

      // Clear current inputs and focus first
      setCodeInputs(['', '', '', '', '', ''])
      setError('')
      setTimeout(() => {
        inputRefs.current[0]?.focus()
      }, 100)
    } catch (error: any) {
      toast.error(error?.data?.message || 'Failed to send verification code')
      startCountdownTimer(30) // Prevent spam on error
    }
  }

  // Check if verify button should be enabled
  const isVerifyDisabled = verifyOtpLoading || codeInputs.some(digit => !digit)

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-2xl p-6 sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center text-xl font-semibold">
            {success ? (
              <>
                <CheckCircle className="mr-2 h-5 w-5 text-green-500" />
                Email Changed Successfully
              </>
            ) : (
              <>
                <Mail className="text-primary mr-2 h-5 w-5" />
                Verify Your Email
              </>
            )}
          </DialogTitle>
        </DialogHeader>

        {/* Error Alert */}
        {error && (
          <Alert variant="destructive" className="mt-4">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {/* Success State */}
        {success && (
          <div className="mt-8 text-center">
            {/* Icon container */}
            <div className="from-primary to-secondary mx-auto mb-3 flex size-14 items-center justify-center rounded-full bg-linear-to-br shadow-md">
              <CheckCircle className="size-6 text-white" />
            </div>

            {/* Title + description */}
            <h3 className="text-xl font-bold text-gray-700">Email Address Updated</h3>
            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-gray-600">
              Your email address has been successfully changed to <strong>{email}</strong>. You can now use this email for future logins.
            </p>
          </div>
        )}

        {/* Main Content */}
        {!success && (
          <div className="mt-4 space-y-4">
            {/* Info about where code was sent */}
            <div className="rounded-lg bg-gray-50 p-4 text-center">
              <p className="mb-1 text-sm text-gray-600">We've sent a 6-digit verification code to:</p>
              <p className="font-medium text-gray-900">{email}</p>
              <p className="mt-1 text-xs text-gray-500">Code expires in {formatSeconds(countdown || COUNTDOWN_TIME)}</p>
            </div>

            {/* Code Input */}
            <div className="space-y-3">
              <Label className="text-sm font-medium">Enter verification code</Label>
              <div className="flex justify-center gap-2">
                {codeInputs.map((digit, index) => (
                  <Input
                    key={index}
                    ref={el => {
                      inputRefs.current[index] = el
                    }}
                    className="focus:border-primary h-12 w-12 border-2 p-0 ps-0 text-center text-lg font-semibold"
                    value={digit}
                    maxLength={1}
                    onChange={e => handleCodeChange(index, e.target.value)}
                    onKeyDown={e => handleKeyDown(index, e)}
                    onPaste={index === 0 ? handlePaste : undefined}
                    disabled={verifyOtpLoading}
                  />
                ))}
              </div>
            </div>

            {/* Verify Button */}
            <Button className="w-full" onClick={handleVerify} disabled={isVerifyDisabled} size="lg">
              {verifyOtpLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Verifying...
                </>
              ) : (
                'Verify & Update Email'
              )}
            </Button>

            {/* Resend Code */}
            <div className="flex items-center justify-center pt-2">
              <button
                type="button"
                onClick={handleResendCode}
                disabled={resendDisabled || isResending}
                className={`flex items-center text-sm transition-colors ${
                  resendDisabled || isResending
                    ? 'cursor-not-allowed text-gray-400'
                    : 'text-primary hover:text-primary/80 cursor-pointer hover:underline'
                }`}
              >
                <RefreshCw className={`mr-1 h-4 w-4 ${isResending ? 'animate-spin' : ''}`} />
                {resendDisabled ? `Resend code in ${formatSeconds(countdown)}` : 'Resend verification code'}
              </button>
            </div>

            {/* Help Text */}
            <div className="pt-2 text-center">
              <p className="text-xs text-gray-500">Didn't receive the code? Check your spam folder or try resending.</p>
            </div>

            {/* Cancel Button */}
            <div className="flex justify-center pt-2">
              <Button type="button" variant="outline" onClick={onCancel} disabled={verifyOtpLoading}>
                Cancel
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
