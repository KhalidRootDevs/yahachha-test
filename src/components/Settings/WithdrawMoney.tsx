'use client'

import { GetSettings } from '@/lib/getSettingsData'
import { useAddWithdrawMutation } from '@/store/features/withdraw/withdrawApi'
import { zodResolver } from '@hookform/resolvers/zod'
import type React from 'react'
import { useState } from 'react'
import { FormProvider, useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import { z } from 'zod'
import InputField from '../custom/input'
import { Button } from '../ui/button'
import { Label } from '../ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select'

const getAmountSchema = () => {
  const minWithdrawAmount = Number(GetSettings('minWithdrawAmount') || 100)
  const maxWithdrawAmount = Number(GetSettings('maxWithdrawAmount') || 25000)

  return z.coerce
    .number({
      invalid_type_error: 'Amount must be a valid number',
      required_error: 'Amount is required'
    })
    .min(minWithdrawAmount, `Minimum withdrawal amount is ${minWithdrawAmount}`)
    .max(maxWithdrawAmount, `Maximum withdrawal amount is ${maxWithdrawAmount}`)
}
// Account type enum for better type safety
const accountTypeSchema = z.enum(['email', 'number'], {
  required_error: 'Account type is required'
})

// Simplified withdraw schema - removed complex superRefine
export const withdrawSchema = z.object({
  method: z.literal('khalti'),
  amount: getAmountSchema(),
  accountType: accountTypeSchema,
  account: z.string().min(1, 'Account information is required'),
  phone: z.string().optional() // Keep for backward compatibility
})

type WithdrawFormValues = z.infer<typeof withdrawSchema>

interface WithdrawMoneyProps {
  setOpenModal: React.Dispatch<React.SetStateAction<boolean>>
}

export default function WithdrawMoney({ setOpenModal }: WithdrawMoneyProps) {
  const [addWithdraw, { isLoading }] = useAddWithdrawMutation()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const minWithdrawAmount = Number(GetSettings('minWithdrawAmount') || 100)
  const maxWithdrawAmount = Number(GetSettings('maxWithdrawAmount') || 25000)

  const form = useForm<WithdrawFormValues>({
    resolver: zodResolver(withdrawSchema),
    defaultValues: {
      amount: undefined,
      method: 'khalti',
      account: '',
      accountType: 'number'
    },
    mode: 'onChange' // Real-time validation
  })

  const watchedAccountType = form.watch('accountType')
  const watchedAmount = form.watch('amount')
  const watchedAccount = form.watch('account')

  // Validate account based on type
  const validateAccount = (value: string, type: 'email' | 'number') => {
    if (!value) return 'Account information is required'

    if (type === 'email') {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
      if (!emailRegex.test(value)) return 'Please enter a valid email address'
      if (value.length > 100) return 'Email cannot exceed 100 characters'
    } else {
      const phoneRegex = /^[0-9]{10}$/
      if (!phoneRegex.test(value)) return 'Phone number must be exactly 10 digits'
    }

    return true
  }

  // Handle account type change
  const handleAccountTypeChange = (value: 'email' | 'number') => {
    form.setValue('accountType', value)
    form.setValue('account', '') // Clear account field when type changes
    form.clearErrors('account') // Clear any existing account errors
  }

  // Handle account input with validation
  const handleAccountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value

    if (watchedAccountType === 'number') {
      // Only allow digits and limit to 10 characters
      const numericValue = value.replace(/\D/g, '').slice(0, 10)
      form.setValue('account', numericValue)

      // Custom validation
      const validation = validateAccount(numericValue, 'number')
      if (validation !== true) {
        form.setError('account', { type: 'manual', message: validation })
      } else {
        form.clearErrors('account')
      }
    } else {
      form.setValue('account', value)

      // Custom validation for email
      const validation = validateAccount(value, 'email')
      if (validation !== true) {
        form.setError('account', { type: 'manual', message: validation })
      } else {
        form.clearErrors('account')
      }
    }
  }

  const onSubmit = async (data: WithdrawFormValues) => {
    if (isSubmitting) return

    // Final validation before submit
    const accountValidation = validateAccount(data.account, data.accountType)
    if (accountValidation !== true) {
      form.setError('account', { type: 'manual', message: accountValidation })
      return
    }

    setIsSubmitting(true)

    try {
      // Prepare submission data
      const submissionData = {
        amount: data.amount,
        account: data.account
      }

      await addWithdraw(submissionData).unwrap()

      toast.success('Withdrawal request submitted successfully')
      form.reset()
      setOpenModal(false)
    } catch (error: any) {
      const errorMessage = error?.data?.message || 'Failed to submit withdrawal request'
      toast.error(errorMessage)
    } finally {
      setIsSubmitting(false)
    }
  }

  // Format amount display
  const formatAmount = (amount: number) => {
    return new Intl.NumberFormat('en-NP', {
      style: 'currency',
      currency: 'NPR',
      minimumFractionDigits: 0
    }).format(amount)
  }

  // Check if form is valid
  const isAmountValid = watchedAmount && watchedAmount >= minWithdrawAmount && watchedAmount <= maxWithdrawAmount
  const isAccountValid = watchedAccount && validateAccount(watchedAccount, watchedAccountType) === true
  const isFormValid = isAmountValid && isAccountValid && !isSubmitting && !isLoading

  const hasErrors = Object.keys(form.formState.errors).length > 0

  return (
    <div className="space-y-6">
      {/* Header Information */}
      <div className="rounded-lg border border-blue-200 bg-blue-50 p-4">
        <h3 className="mb-2 text-sm font-medium text-blue-900">Withdrawal Limits</h3>
        <ul className="space-y-1 text-sm text-blue-700">
          <li>• Minimum: {formatAmount(minWithdrawAmount)}</li>
          <li>• Maximum: {formatAmount(maxWithdrawAmount)}</li>
          <li>• Processing time: 1-3 business days</li>
        </ul>
      </div>

      <FormProvider {...form}>
        <form className="space-y-6" onSubmit={form.handleSubmit(onSubmit)}>
          {/* Amount Input */}
          <div className="space-y-2">
            <InputField
              type="number"
              name="amount"
              label="Withdrawal Amount"
              placeholder="Enter amount (NPR)"
              required
              className="w-full"
              min={minWithdrawAmount}
            />
            {watchedAmount && watchedAmount >= minWithdrawAmount && watchedAmount <= maxWithdrawAmount && (
              <p className="text-sm text-green-600">Amount: {formatAmount(watchedAmount)}</p>
            )}
          </div>

          {/* Payment Method */}
          <div className="space-y-2">
            <Label htmlFor="method" className="text-sm font-medium">
              Payment Method
            </Label>
            <Select value={form.watch('method')} onValueChange={value => form.setValue('method', value as 'khalti')}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select payment method" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="khalti">
                  <div className="flex items-center space-x-2">
                    <span>Khalti Payment</span>
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>
            {form.formState.errors.method && <p className="text-sm text-red-500">{form.formState.errors.method.message}</p>}
          </div>

          {/* Account Type */}
          <div className="space-y-2">
            <Label htmlFor="accountType" className="text-sm font-medium">
              Account Type
            </Label>
            <Select value={watchedAccountType} onValueChange={handleAccountTypeChange}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select account type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="number">Phone Number</SelectItem>
                <SelectItem value="email">Email Address</SelectItem>
              </SelectContent>
            </Select>
            {form.formState.errors.accountType && <p className="text-sm text-red-500">{form.formState.errors.accountType.message}</p>}
          </div>

          {/* Account Information */}
          <div className="space-y-2">
            <Label htmlFor="account" className="text-sm font-medium">
              {watchedAccountType === 'email' ? 'Email Address' : 'Phone Number'}
            </Label>
            <input
              type={watchedAccountType === 'email' ? 'email' : 'tel'}
              {...form.register('account')}
              onChange={handleAccountChange}
              placeholder={watchedAccountType === 'email' ? 'Enter your email address' : 'Enter phone number'}
              className="border-input bg-background ring-offset-background placeholder:text-muted-foreground focus-visible:ring-ring flex h-10 w-full rounded-md border px-3 py-2 text-sm file:border-0 file:bg-transparent file:text-sm file:font-medium focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
              maxLength={watchedAccountType === 'number' ? 10 : 100}
            />
            {watchedAccountType === 'number' && <p className="text-xs text-gray-500">{form.watch('account')?.length || 0}/10 digits</p>}
            {form.formState.errors.account && <p className="text-sm text-red-500">{form.formState.errors.account.message}</p>}
          </div>

          {/* Submit Button */}
          <div className="space-y-3">
            {hasErrors && (
              <div className="rounded-md border border-red-200 bg-red-50 p-3">
                <p className="text-sm text-red-600">Please fix the errors above before submitting.</p>
              </div>
            )}

            <Button type="submit" className="w-full" disabled={!isFormValid} size="lg">
              {isSubmitting || isLoading ? (
                <span className="flex items-center space-x-2">
                  <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24">
                    <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" className="opacity-25" />
                    <path
                      fill="currentColor"
                      d="M4 12a8 8 0 0 1 8-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 0 1 4 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      className="opacity-75"
                    />
                  </svg>
                  <span>Processing...</span>
                </span>
              ) : (
                'Submit Withdrawal Request'
              )}
            </Button>

            <Button
              type="button"
              variant="outline"
              onClick={() => setOpenModal(false)}
              className="w-full"
              disabled={isSubmitting || isLoading}
            >
              Cancel
            </Button>
          </div>
        </form>
      </FormProvider>
    </div>
  )
}
