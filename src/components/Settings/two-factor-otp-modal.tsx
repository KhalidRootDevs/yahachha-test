import { useResend2FAOtpMutation, useSubmit2FAOtpMutation, useUpdateOwnProfileMutation } from '@/store/features/user/userApi'
import { AlertCircle, CheckCircle, Loader2, Mail, Phone, RefreshCw } from 'lucide-react'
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

interface TwoFactorOtpModalProps {
  open: boolean
  onClose: () => void
  user: {
    validity: number | null
    otpSentTo: string | null
    selectedMethod: 'email' | 'phone'
  } | null
  onSuccess: () => void
  pendingMethod: 'email' | 'phone'
}

const TwoFactorOtpModal = ({ open, onClose, user, onSuccess, pendingMethod }: TwoFactorOtpModalProps) => {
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
  const [submitOtp, { isLoading: submitLoading }] = useSubmit2FAOtpMutation()
  const [resend2FAOtp, { isLoading: resendLoading }] = useResend2FAOtpMutation()
  const [updateUser] = useUpdateOwnProfileMutation()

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
    if (!open) {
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
  }, [open])

  // Setup initial countdown timer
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
      const response = await submitOtp({ otp: code }).unwrap()

      if (response.message) {
        // Update user profile with 2FA settings
        const updateData = {
          TwoFA: true,
          twoFA_method: pendingMethod
        }

        await updateUser(updateData).unwrap()

        setSuccess(true)
        toast.success('2FA enabled successfully!')

        // Close modal after showing success
        setTimeout(() => {
          onSuccess()
        }, 1500)
      }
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
    if (resendDisabled || resendLoading) return

    try {
      const res = await resend2FAOtp({}).unwrap()

      if (res?.message) {
        toast.success('New verification code sent!')

        // Setup countdown timer
        if (res.validity) {
          const now = Date.now()
          const validity = Number(res.validity)
          const secondsLeft = Math.ceil((validity - now) / 1000)
          startCountdownTimer(secondsLeft > 0 ? secondsLeft : 60)
        } else {
          startCountdownTimer(60)
        }

        // Clear current inputs and focus first
        setCodeInputs(['', '', '', '', '', ''])
        setError('')
        setTimeout(() => {
          inputRefs.current[0]?.focus()
        }, 100)
      }
    } catch (error: any) {
      toast.error(error?.data?.message || 'Failed to send verification code')
      startCountdownTimer(30) // Prevent spam on error
    }
  }

  // Check if verify button should be enabled
  const isVerifyDisabled = submitLoading || codeInputs.some(digit => !digit)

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
                {pendingMethod === 'email' ? (
                  <Mail className="text-primary mr-2 h-5 w-5" />
                ) : (
                  <Phone className="text-primary mr-2 h-5 w-5" />
                )}
                Verify Your Identity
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
            <h3 className="text-xl font-bold text-gray-700">Two-Factor Authentication Enabled</h3>
            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-gray-600">
              Your account security has been successfully upgraded. From now on, a verification code will be required each time you log in.
            </p>

            {/* Optional CTA */}
            {/* <div className="mt-6">
              <button
                onClick={() => onClose()}
                className="rounded-lg bg-green-600 px-6 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-green-700"
              >
                Continue to Dashboard
              </button>
            </div> */}
          </div>
        )}

        {/* Main Content */}
        {!success && (
          <div className="mt-4 space-y-4">
            {/* Info about where code was sent */}
            <div className="rounded-lg bg-gray-50 p-4 text-center">
              <p className="mb-1 text-sm text-gray-600">We've sent a 6-digit verification code to:</p>
              <p className="font-medium text-gray-900">{user?.otpSentTo || `your ${pendingMethod === 'email' ? 'email' : 'phone'}`}</p>
              <p className="mt-1 text-xs text-gray-500">Code expires in {formatSeconds(countdown || 300)}</p>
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
                    className="focus:border-primary h-12 w-12 border-2 text-center text-lg font-semibold"
                    value={digit}
                    maxLength={1}
                    onChange={e => handleCodeChange(index, e.target.value)}
                    onKeyDown={e => handleKeyDown(index, e)}
                    onPaste={index === 0 ? handlePaste : undefined}
                    disabled={submitLoading}
                  />
                ))}
              </div>
            </div>

            {/* Verify Button */}
            <Button className="w-full" onClick={handleVerify} disabled={isVerifyDisabled} size="lg">
              {submitLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Verifying...
                </>
              ) : (
                'Verify & Enable 2FA'
              )}
            </Button>

            {/* Resend Code */}
            <div className="flex items-center justify-center pt-2">
              <button
                type="button"
                onClick={handleResendCode}
                disabled={resendDisabled || resendLoading}
                className={`flex items-center text-sm transition-colors ${
                  resendDisabled || resendLoading
                    ? 'cursor-not-allowed text-gray-400'
                    : 'text-primary hover:text-primary/80 cursor-pointer hover:underline'
                }`}
              >
                <RefreshCw className={`mr-1 h-4 w-4 ${resendLoading ? 'animate-spin' : ''}`} />
                {resendDisabled ? `Resend code in ${formatSeconds(countdown)}` : 'Resend verification code'}
              </button>
            </div>

            {/* Help Text */}
            <div className="pt-2 text-center">
              <p className="text-xs text-gray-500">Didn't receive the code? Check your spam folder or try resending.</p>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}

export default TwoFactorOtpModal
