'use client'

import { useAuth } from '@/hooks/use-auth'
import { useRequest2FAOtpMutation, useUpdateOwnProfileMutation } from '@/store/features/user/userApi'
import { AlertTriangle, CheckCircle, Info, Mail, Phone } from 'lucide-react'
import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { Alert, AlertDescription } from '../ui/alert'
import { Button } from '../ui/button'
import { Card, CardContent } from '../ui/card'
import { Label } from '../ui/label'
import { RadioGroup, RadioGroupItem } from '../ui/radio-group'
import { Switch } from '../ui/switch'
import TwoFactorOtpModal from './two-factor-otp-modal'

type OtpModalPayload = {
  validity: number | null
  otpSentTo: string | null
  selectedMethod: 'email' | 'phone'
}

type PendingState = {
  enabled: boolean
  method: 'email' | 'phone'
}

export default function Authentication() {
  const {
    user: {
      user: { TwoFA, email, phone, twoFA_method, phoneVerified }
    }
  } = useAuth()

  // Current state (what's actually saved)
  const [currentState, setCurrentState] = useState<PendingState>({
    enabled: TwoFA || false,
    method: twoFA_method || 'email'
  })

  // Pending changes (what user is configuring)
  const [pendingState, setPendingState] = useState<PendingState>({
    enabled: TwoFA || false,
    method: twoFA_method || 'email'
  })

  // Modal and loading states
  const [otpModalOpen, setOtpModalOpen] = useState(false)
  const [otpModalPayloads, setOtpModalPayloads] = useState<OtpModalPayload | null>(null)
  const [isProcessing, setIsProcessing] = useState(false)

  // API hooks
  const [updateUser] = useUpdateOwnProfileMutation()
  const [request2FAOtp, { isLoading: request2FAOtpLoading }] = useRequest2FAOtpMutation()

  // Check if there are pending changes
  const hasChanges = currentState.enabled !== pendingState.enabled || currentState.method !== pendingState.method

  // Validate phone number
  const isPhoneValid = phone && phone.length > 0 && !phone.startsWith('-') && /^\+?[\d\s\-()]+$/.test(phone)

  // Update states when user data changes
  useEffect(() => {
    const newState = {
      enabled: TwoFA || false,
      method: twoFA_method || 'email'
    }
    setCurrentState(newState)
    setPendingState(newState)
  }, [TwoFA, twoFA_method])

  // Handle toggle change
  const handleToggle = (checked: boolean) => {
    setPendingState(prev => ({
      ...prev,
      enabled: checked
    }))
  }

  // Handle method change
  const handleMethodChange = (method: string) => {
    if (method === 'phone' && !isPhoneValid) {
      toast.error('Please set a valid phone number first')
      return
    }
    setPendingState(prev => ({
      ...prev,
      method: method as 'email' | 'phone'
    }))
  }

  // Cancel changes
  const handleCancel = () => {
    setPendingState(currentState)
  }

  // Apply changes
  const handleApplyChanges = async () => {
    if (!hasChanges) return

    setIsProcessing(true)

    try {
      if (!pendingState.enabled) {
        // Disable 2FA directly
        await handleDisable2FA()
      } else {
        // Enable 2FA or change method - requires OTP verification
        await handleEnable2FA()
      }
    } catch (error: any) {
      toast.error(error?.data?.message || 'Failed to update settings')
    } finally {
      setIsProcessing(false)
    }
  }

  // Disable 2FA
  const handleDisable2FA = async () => {
    try {
      await updateUser({ TwoFA: false }).unwrap()
      setCurrentState(pendingState)
      toast.success('2FA has been disabled')
    } catch (error: any) {
      throw error
    }
  }

  // Enable 2FA or change method
  const handleEnable2FA = async () => {
    try {
      const payload = {
        method: pendingState.method,
        ...(pendingState.method === 'email' ? { email } : { phone: phone.replace(/-/g, '') })
      }

      const res = await request2FAOtp(payload).unwrap()
      if (res?.validity) {
        setOtpModalPayloads({
          validity: res?.validity,
          otpSentTo: res?.otpSentTo,
          selectedMethod: pendingState.method
        })
        setOtpModalOpen(true)
      }
    } catch (error: any) {
      throw error
    }
  }

  // Handle successful OTP verification
  const handleOtpSuccess = () => {
    setCurrentState(pendingState)
    setOtpModalPayloads(null)
    setOtpModalOpen(false)
  }

  // Utility functions
  const maskEmail = (email: string) => {
    if (!email) return 'Not provided'
    const [username, domain] = email.split('@')
    const maskedUsername = username.length > 2 ? username?.substring(0, 2) + '*'.repeat(username.length - 2) : username
    return `${maskedUsername}@${domain}`
  }

  const maskPhoneNumber = (phone: string) => {
    if (!phone || phone.length === 0) return 'Not provided'
    if (phone.startsWith('-') || (phone.includes('-') && phone.indexOf('-') === 0)) return 'Invalid number'
    if (!/^\+?[\d\s\-()]+$/.test(phone)) return 'Invalid format'
    return phone.replace(/(\d{3})\d{4}(\d{3})/, '$1****$2')
  }

  return (
    <div>
      <Card className="py-2 md:py-4 lg:py-6">
        <CardContent className="space-y-6 rounded-lg bg-white p-4 sm:p-6">
          <div>
            {/* Header */}
            <div className="flex items-start justify-between">
              <div className="space-y-1">
                <h2 className="text-lg font-semibold text-gray-900">Two-Factor Authentication</h2>
                <p className="text-sm text-gray-600">Add an extra layer of security to your account</p>
              </div>
              <Switch
                id="2FactorAuthentication"
                name="authentication"
                checked={pendingState.enabled}
                onCheckedChange={handleToggle}
                className="data-[state=unchecked]:bg-gray-500"
              />
            </div>

            {/* Current Status */}
            <div className="rounded-lg border bg-gray-50 p-4">
              <div className="flex items-center space-x-2">
                {currentState.enabled ? (
                  <>
                    <CheckCircle className="h-5 w-5 text-green-500" />
                    <div>
                      <p className="text-sm font-medium text-green-700">2FA is currently enabled</p>
                      <p className="text-xs text-green-600">
                        Active method: {currentState.method === 'email' ? 'Email' : 'SMS'} verification
                      </p>
                    </div>
                  </>
                ) : (
                  <>
                    <AlertTriangle className="h-5 w-5 text-amber-500" />
                    <div>
                      <p className="text-sm font-medium text-amber-700">2FA is currently disabled</p>
                      <p className="text-xs text-amber-600">Your account is less secure without 2FA</p>
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Method Selection */}
            {pendingState.enabled && (
              <div className="space-y-4 border-t pt-6">
                <div>
                  <h3 className="mb-2 text-base font-medium text-gray-800">Choose verification method</h3>
                  <p className="mb-4 text-sm text-gray-600">Select how you'd like to receive verification codes</p>
                </div>

                <RadioGroup value={pendingState.method} onValueChange={handleMethodChange} className="space-y-3">
                  {/* Email Option */}
                  <Label
                    htmlFor="email-method"
                    className="flex cursor-pointer items-center space-x-3 rounded-lg border p-4 transition-colors hover:bg-gray-50"
                  >
                    <RadioGroupItem value="email" id="email-method" />
                    <div className="flex flex-1 items-center space-x-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100">
                        <Mail className="h-5 w-5 text-blue-600" />
                      </div>
                      <div className="flex-1">
                        <div className="text-sm font-medium text-gray-900">Email Verification</div>
                        <p className="text-sm text-gray-500">{maskEmail(email)}</p>
                      </div>
                    </div>
                  </Label>

                  {/* Phone Option */}
                  {phoneVerified && (
                    <Label
                      htmlFor="phone-method"
                      className="flex cursor-pointer items-center space-x-3 rounded-lg border p-4 transition-colors hover:bg-gray-50"
                    >
                      <RadioGroupItem value="phone" id="phone-method" />
                      <div className="flex flex-1 items-center space-x-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-100">
                          <Phone className="h-5 w-5 text-green-600" />
                        </div>
                        <div className="flex-1">
                          <div className="text-sm font-medium text-gray-900">SMS Verification</div>
                          <p className="text-sm text-gray-500">{maskPhoneNumber(phone?.replace(/-/g, '') || '')}</p>
                        </div>
                      </div>
                    </Label>
                  )}
                </RadioGroup>
              </div>
            )}

            {/* Pending Changes Alert */}
            {hasChanges && (
              <Alert className="border-blue-200 bg-blue-50">
                <Info className="h-4 w-4 text-blue-600" />
                <AlertDescription className="text-blue-800">
                  <strong>Pending changes:</strong>
                  <ul className="mt-2 space-y-1 text-sm">
                    {currentState.enabled !== pendingState.enabled && (
                      <li>• 2FA will be {pendingState.enabled ? 'enabled' : 'disabled'}</li>
                    )}
                    {currentState.method !== pendingState.method && pendingState.enabled && (
                      <li>• Verification method will change to {pendingState.method === 'email' ? 'Email' : 'SMS'}</li>
                    )}
                  </ul>
                </AlertDescription>
              </Alert>
            )}

            {/* Action Buttons */}
            {hasChanges && (
              <div className="flex justify-end space-x-3 border-t pt-4">
                <Button variant="outline" onClick={handleCancel} disabled={isProcessing || request2FAOtpLoading}>
                  Cancel
                </Button>
                <Button
                  onClick={handleApplyChanges}
                  isLoading={isProcessing || request2FAOtpLoading}
                  disabled={isProcessing || request2FAOtpLoading}
                >
                  {pendingState.enabled ? 'Verify & Enable' : 'Disable 2FA'}
                </Button>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* OTP Modal */}
      <TwoFactorOtpModal
        open={otpModalOpen}
        onClose={() => {
          setOtpModalOpen(false)
          setOtpModalPayloads(null)
        }}
        user={otpModalPayloads}
        onSuccess={handleOtpSuccess}
        pendingMethod={pendingState.method}
      />
    </div>
  )
}
