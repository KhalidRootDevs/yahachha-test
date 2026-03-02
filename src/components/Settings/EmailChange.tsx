import Input from '@/components/custom/input'
import SubmitButton from '@/components/shared/SubmitButton'
import { EmailChangeFormData, emailChangeSchema } from '@/schemas'
import { useRequestEmailChangeMutation } from '@/store/features/user/userApi'
import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { FormProvider, useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import { Card, CardContent } from '../ui/card'
import EmailOtpVerificationModal from './EmailOtpVerificationModal'

export default function EmailChange({ userType }: { userType?: string }) {
  const [updateOwn, { isLoading }] = useRequestEmailChangeMutation()
  const [showOtpModal, setShowOtpModal] = useState(false)
  const [newEmail, setNewEmail] = useState('')

  // Use the react-hook-form hook
  const form = useForm<EmailChangeFormData>({
    resolver: zodResolver(emailChangeSchema),
    defaultValues: {
      email: ''
    }
  })

  // Handle form submission
  const onSubmit = (data: EmailChangeFormData) => {
    updateOwn(data)
      .unwrap()
      .then(() => {
        toast.success('Verification code sent to your new email address')
        setNewEmail(data.email)
        setShowOtpModal(true)
        form.reset()
      })
      .catch((e: any) => {
        if (e.data.message) {
          toast.error(e.data.message)
        } else {
          toast.error('Please try again later')
        }
      })
  }

  const handleOtpSuccess = () => {
    setShowOtpModal(false)
    setNewEmail('')
    toast.success('Email changed successfully')
  }

  const handleOtpCancel = () => {
    setShowOtpModal(false)
    setNewEmail('')
  }

  return (
    <>
      <Card className="py-2 md:py-4 lg:py-6">
        <CardContent className="space-y-2 rounded-lg bg-white p-2 sm:p-5">
          <div className="px-2 py-5 sm:px-0">
            {/* Wrap form with FormProvider to give context to all child components */}
            <FormProvider {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-10">
                <div className="mb-4">
                  <label className="mb-2 block text-sm font-medium text-gray-700">New Email Address</label>
                  <Input
                    name="email"
                    type="email"
                    placeholder="Enter your new email address"
                    inputClass="w-full p-2 border rounded-md focus:ring-green-400 focus:border-green-400"
                  />
                </div>

                {/* Submit Button */}
                <div className="flex items-end justify-end">
                  <SubmitButton isLoading={isLoading} type="submit" text="Send Verification Code" className="bg-primary text-white" />
                </div>
              </form>
            </FormProvider>
          </div>
        </CardContent>
      </Card>

      {/* OTP Verification Modal */}
      <EmailOtpVerificationModal
        isOpen={showOtpModal}
        onOpenChange={setShowOtpModal}
        email={newEmail}
        onSuccess={handleOtpSuccess}
        onCancel={handleOtpCancel}
      />
    </>
  )
}
