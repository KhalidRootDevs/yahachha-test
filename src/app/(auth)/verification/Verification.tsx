'use client'

import type React from 'react'

import { formatSeconds } from '@/components/Settings/two-factor-otp-modal'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { usePhoneOtpVerifyMutation, usePhoneVerificationMutation } from '@/store/features/phoneVerification/pnVerificationApi'
import { AlertCircle, ArrowLeft, ArrowRight, CheckCircle, Loader2, Phone, RefreshCw, XCircle } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

export default function VerificationModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [step, setStep] = useState(1)
  const [phone, setPhone] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const [codeInputs, setCodeInputs] = useState(['', '', '', '', '', ''])
  const inputRefs = useRef<(HTMLInputElement | null)[]>([])

  const [sendNumber, { isLoading: sendNumLoading }] = usePhoneVerificationMutation()
  const [sendOtp, { isLoading: sendOtpLoading }] = usePhoneOtpVerifyMutation()

  const [resendDisabled, setResendDisabled] = useState(false)
  const [countdown, setCountdown] = useState(0)

  // updated input=>
  const [phoneNumber, setPhoneNumber] = useState('98')
  const [isValid, setIsValid] = useState<boolean | null>(null)
  const [errorMessage, setErrorMessage] = useState('')
  const validateNepalPhone = (phone: string): { isValid: boolean; message: string } => {
    // Remove all non-digit characters for validation
    const cleanPhone = phone.replace(/\D/g, '')

    if (cleanPhone.length === 10) {
      // const validPrefixes = ['98', '97', '96', '95', '94', '85', '84', '82', '81', '80']
      // const prefix = cleanPhone.slice(0, 2)

      // if (!validPrefixes.includes(prefix)) {
      //   return { isValid: false, message: 'Invalid Nepal mobile number prefix' }
      // }

      return { isValid: true, message: 'Valid Nepal phone number' }
    }

    if (cleanPhone.length === 0) {
      return { isValid: false, message: 'Phone number is required' }
    }

    if (cleanPhone.length < 10) {
      return { isValid: false, message: 'Phone number must be 10 digits' }
    }

    return { isValid: false, message: 'Phone number must be exactly 10 digits' }
  }

  const formatPhoneNumber = (value: string) => {
    // Remove all non-digit characters
    const cleaned = value.replace(/\D/g, '')

    // Limit to 10 digits
    const limited = cleaned.slice(0, 10)

    // Format as XX-XXXX-XXXX
    if (limited.length <= 2) {
      return limited
    } else if (limited.length <= 6) {
      return `${limited.slice(0, 2)}-${limited.slice(2)}`
    } else {
      return `${limited.slice(0, 2)}-${limited.slice(2, 6)}-${limited.slice(6, 10)}`
    }
  }

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value
    const formatted = formatPhoneNumber(value)
    setPhoneNumber(formatted)

    // Validate on every change
    const validation = validateNepalPhone(formatted)
    setIsValid(validation.isValid)
    setErrorMessage(validation.message)
  }
  // Add timer ref to track the active timer
  const timerRef = useRef<NodeJS.Timeout | null>(null)

  const clearTimer = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current)
      timerRef.current = null
    }
  }

  const startResendCountdown = (duration: number) => {
    clearTimer()
    setResendDisabled(true)
    setCountdown(duration)

    timerRef.current = setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) {
          clearTimer()
          setResendDisabled(false)
          return 0
        }
        return prev - 1
      })
    }, 1000)
  }

  // Reset everything when modal closes
  useEffect(() => {
    if (!open) {
      // Clear the timer immediately when modal closes
      clearTimer()

      // Reset states after animation
      setTimeout(() => {
        setStep(1)
        setPhone('')
        setCodeInputs(['', '', '', '', '', ''])
        setError('')
        setSuccess(false)
        setResendDisabled(false)
        setCountdown(0)
      }, 300)
    }
  }, [open])

  // Cleanup timer on component unmount
  useEffect(() => {
    return () => {
      clearTimer()
    }
  }, [])

  const handleNext = async () => {
    try {
      const rawPhone = phoneNumber.replace(/-/g, '')

      await sendNumber({ phone: rawPhone })
        .unwrap()
        .then(res => {
          setError('')
          if (res?.validity) {
            const remainingMs = res.validity - Date.now()
            const otpDurationInSeconds = Math.floor(remainingMs / 1000)
            if (otpDurationInSeconds > 0) {
              startResendCountdown(otpDurationInSeconds)
            }
          }
        })

      setStep(2)
    } catch (err: any) {
      setError(err?.data?.message || 'Failed to send verification code. Please try again.')
    }
  }

  const handleCodeChange = (index: number, value: string) => {
    if (!/^\d*$/.test(value)) return
    const newCodeInputs = [...codeInputs]
    newCodeInputs[index] = value
    setCodeInputs(newCodeInputs)
    if (value && index < 5) inputRefs.current[index + 1]?.focus()
  }

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !codeInputs[index] && index > 0) {
      const newCodeInputs = [...codeInputs]
      newCodeInputs[index - 1] = ''
      setCodeInputs(newCodeInputs)
      inputRefs.current[index - 1]?.focus()
    }
  }

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault()
    const pastedData = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6)
    if (pastedData) {
      const newCodeInputs = [...codeInputs]
      for (let i = 0; i < pastedData.length; i++) {
        if (i < 6) newCodeInputs[i] = pastedData[i]
      }
      setCodeInputs(newCodeInputs)
      const nextEmptyIndex = newCodeInputs.findIndex(val => !val)
      if (nextEmptyIndex !== -1) inputRefs.current[nextEmptyIndex]?.focus()
      else inputRefs.current[5]?.focus()
    }
  }

  const handleVerify = async () => {
    const rawPhone = phoneNumber.replace(/-/g, '')
    const code = codeInputs.join('')
    if (code.length !== 6) {
      setError('Please enter all 6 digits')
      return
    }

    try {
      const res = await sendOtp({ otp: code, phone: rawPhone }).unwrap()
      setError('')
      setSuccess(true)

      if (res?.validity) {
        const remainingMs = res.validity - Date.now()
        const otpDurationInSeconds = Math.floor(remainingMs / 1000)
        if (otpDurationInSeconds > 0) {
          startResendCountdown(otpDurationInSeconds)
        }
      }

      clearTimer()
      setTimeout(() => {
        onClose()
      }, 1500)
    } catch (err: any) {
      setError(err?.data?.message || 'Invalid verification code. Please try again.')
    }
  }

  const handleResendCode = async () => {
    if (resendDisabled) return

    const rawPhone = phoneNumber.replace(/-/g, '')

    setError('')
    try {
      const res = await sendNumber({ phone: rawPhone }).unwrap()
      if (res?.validity) {
        const remainingMs = res.validity - Date.now()
        const otpDurationInSeconds = Math.floor(remainingMs / 1000)
        if (otpDurationInSeconds > 0) {
          startResendCountdown(otpDurationInSeconds)
        }
      }
      setCodeInputs(['', '', '', '', '', ''])
      inputRefs.current[0]?.focus()
    } catch (err: any) {
      setError(err?.data?.message || 'Failed to resend code. Please try again.')
    }
  }

  const handleBackToStep1 = () => {
    // Clear timer when going back to step 1
    clearTimer()
    setStep(1)
    setError('')
    setResendDisabled(false)
    setCountdown(0)
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="rounded-2xl p-2.5 min-[350px]:p-6 sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center text-xl font-semibold">
            {step === 1 ? (
              <>
                <Phone className="text-primary mr-2 h-5 w-5" />
                Verify Your Phone Number
              </>
            ) : success ? (
              <>
                <CheckCircle className="mr-2 h-5 w-5 text-green-500" />
                Verification Successful
              </>
            ) : (
              <div className="flex items-center">
                <Button variant="ghost" size="icon" className="mr-2 h-8 w-8" onClick={handleBackToStep1}>
                  <ArrowLeft className="h-4 w-4" />
                </Button>
                Enter Verification Code
              </div>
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
          <Alert className="mt-4 flex items-center gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-green-800 shadow-sm">
            {/* Success Icon */}
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-100">
              <CheckCircle className="h-6 w-6 text-green-600" />
            </div>

            {/* Content */}
            <div className="flex flex-col">
              <span className="flex items-center text-sm font-medium">✅ Phone Verification Successful</span>
              <AlertDescription className="mt-1 text-sm text-green-700">Your phone number has been verified securely 🎉</AlertDescription>
            </div>
          </Alert>
        )}

        {step === 1 && !success && (
          <div className="mt-4 space-y-4">
            <div className="space-y-2">
              <Label htmlFor="phone">Phone Number</Label>
              {/* <div className="relative">
                <Input
                  max={11}
                  id="phone"
                  className="pl-10"
                  placeholder="Enter Your Mobile Number"
                  value={phone}
                  onChange={handlePhoneChange}
                />
                <Phone className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-gray-400" />
              </div> */}
              <div className="space-y-2">
                <div className="mt-1 flex items-center gap-2">
                  <div className="bg-muted flex items-center rounded-md border px-3 py-2 text-sm font-medium text-white">🇳🇵 +977</div>
                  <div className="relative flex-1">
                    <Input
                      id="phone"
                      type="tel"
                      placeholder="98-1234-5678"
                      value={phoneNumber}
                      onChange={handlePhoneChange}
                      className={`${
                        isValid === true
                          ? 'border-green-500 focus:border-green-500'
                          : isValid === false
                            ? 'border-red-500 focus:border-red-500'
                            : ''
                      }`}
                    />
                    <div className="absolute top-1/2 right-3 -translate-y-1/2">
                      {isValid === true && <CheckCircle className="h-4 w-4 text-green-500" />}
                      {isValid === false && phoneNumber && <XCircle className="h-4 w-4 text-red-500" />}
                    </div>
                  </div>
                </div>
                {errorMessage && <p className={`text-sm ${isValid ? 'text-green-600' : 'text-red-600'}`}>{errorMessage}</p>}

                <div className="text-muted-foreground hidden space-y-1 text-xs">
                  <p>• Enter 10-digit mobile number: 98-1234-5678</p>
                  <p>• Valid prefixes: 98, 97, 96, 95, 94, 85, 84, 82, 81, 80</p>
                  <p>• Country code +977 is automatically included</p>
                </div>
              </div>

              <p className="text-xs text-gray-500">We'll send a verification code to this number</p>
            </div>

            <Button className="mt-4 w-full" onClick={handleNext} disabled={sendNumLoading || !isValid}>
              {sendNumLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Sending Code...
                </>
              ) : (
                <>
                  Next
                  <ArrowRight className="ml-2 h-4 w-4" />
                </>
              )}
            </Button>
          </div>
        )}

        {step === 2 && !success && (
          <div className="mt-4 space-y-4">
            <div className="space-y-2">
              <Label htmlFor="code">Enter 6-digit Code</Label>
              <p className="text-xs text-gray-500">We sent a code to {phone}</p>

              <div className="mt-2 flex justify-between gap-1 sm:gap-2">
                {codeInputs.map((digit, index) => (
                  <Input
                    key={index}
                    ref={el => {
                      inputRefs.current[index] = el
                    }}
                    className="size-9 p-0 text-center text-lg font-medium min-[400px]:size-14"
                    value={digit}
                    maxLength={1}
                    onChange={e => handleCodeChange(index, e.target.value)}
                    onKeyDown={e => handleKeyDown(index, e)}
                    onPaste={index === 0 ? handlePaste : undefined}
                    autoFocus={index === 0}
                  />
                ))}
              </div>
            </div>

            <Button className="mt-4 w-full" onClick={handleVerify} disabled={sendOtpLoading || codeInputs.some(digit => !digit)}>
              {sendOtpLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Verifying...
                </>
              ) : (
                'Verify'
              )}
            </Button>

            <div className="mt-2 flex justify-center">
              <Button
                variant="link"
                className="text-primary text-sm"
                onClick={handleResendCode}
                disabled={resendDisabled || sendNumLoading}
              >
                {/* Didn't receive a code? Resend */}
                <RefreshCw className="mr-1 h-3 w-3" />
                {resendDisabled ? `Resend code in ${formatSeconds(countdown)}` : 'Resend code'}
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
