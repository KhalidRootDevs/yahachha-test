import Input from '@/components/custom/input'
import SubmitButton from '@/components/shared/SubmitButton'

import { useAuth } from '@/hooks/use-auth'
import { changePasswordSchema, PasswordChangeFormData } from '@/schemas'
import { useUpdateOwnProfileMutation } from '@/store/features/user/userApi'
import { zodResolver } from '@hookform/resolvers/zod'
import { FormProvider, useForm } from 'react-hook-form' // Import FormProvider here
import toast from 'react-hot-toast'
import { Card, CardContent } from '../ui/card'

export default function PasswordChange({ userType }: { userType?: string }) {
  const [updateOwn, { isLoading }] = useUpdateOwnProfileMutation()
  const { user } = useAuth()
  const hasPassword = !!user?.user?.hasPassword

  // Use the react-hook-form hook
  const form = useForm<PasswordChangeFormData>({
    resolver: zodResolver(changePasswordSchema(hasPassword)),
    defaultValues: {
      password: '',
      newPassword: '',
      confirmPassword: ''
    }
  })

  // Handle form submission
  const onSubmit = (data: PasswordChangeFormData) => {
    const { confirmPassword, ...payload } = data
    if (!hasPassword) delete payload.password
    updateOwn(payload)
      .unwrap()
      .then(() => {
        toast.success('Password changed successfully')
        form.reset()
      })
      .catch((e: any) => {
        if (e.data.message) {
          toast.error(e.data.message)
        } else {
          toast.error('please try again later')
        }

        // form.setError('confirmPassword', {
        //   type: 'custom',
        //   message: e.data.message || 'Error changing password please try again'
        // })
      })
  }
  return (
    <Card className="py-2 md:py-4 lg:py-6">
      <CardContent className="space-y-2 rounded-lg bg-white p-2 sm:p-5">
        <div className="px-2 py-5 sm:px-0">
          {/* Wrap form with FormProvider to give context to all child components */}
          <FormProvider {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-10">
              {hasPassword && (
                <div className="mb-4">
                  <label className="mb-2 block text-sm font-medium text-gray-700">Old Password</label>
                  <Input
                    name="password"
                    type="password"
                    placeholder="Old Password"
                    inputClass="w-full p-2 border rounded-md focus:ring-green-400 focus:border-green-400"
                  />
                </div>
              )}

              <div className="mb-4">
                <label className="mb-2 block text-sm font-medium text-gray-700">{hasPassword ? 'New Password' : 'Password'}</label>
                <Input
                  name="newPassword"
                  type="password"
                  placeholder={hasPassword ? 'New Password' : 'Password'}
                  inputClass="w-full p-2 border rounded-md focus:ring-green-400 focus:border-green-400"
                />
              </div>

              <div className="mb-4">
                <label className="mb-2 block text-sm font-medium text-gray-700">Confirm Password</label>
                <Input
                  name="confirmPassword"
                  type="password"
                  placeholder="Confirm Password"
                  inputClass="w-full p-2 border rounded-md focus:ring-green-400 focus:border-green-400 placeholder-opacity-50"
                />
              </div>

              {/* Submit Button */}
              <div className="flex items-end justify-end">
                {/* <Button type="submit" size="lg" className="bg-primary-50 text-white">
              Change Password
            </Button> */}
                <SubmitButton
                  isLoading={isLoading}
                  type="submit"
                  text={hasPassword ? 'Change Password' : 'Set Password'}
                  className="bg-primary text-white"
                />
              </div>
            </form>
          </FormProvider>
        </div>
      </CardContent>
    </Card>
  )
}
