'use client'

import { Label } from '@/components/ui/label'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { CompleteVerificationFormValues } from '@/schemas/validation-schemas'
import { useFormContext } from 'react-hook-form'

export function VerificationTypeSection() {
  const {
    register,
    watch,
    setValue,
    formState: { errors }
  } = useFormContext<CompleteVerificationFormValues>()
  const verificationType = watch('verificationType')
  // useEffect(() => {
  //   if (!verificationType) {
  //     setValue('verificationType', 'individual')
  //   }
  // }, [setValue, verificationType])
  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg font-semibold">Choose Your Verification Type</h2>
        <p className="mt-1 text-sm text-gray-600">Please select whether you're registering as an Individual or a Business.</p>
        <p className="text-sm text-gray-600">
          Each option has different required fields. Your account will be verified based on this selection.
        </p>
      </div>

      <div className="space-y-3">
        <h3 className="font-medium">Choose yourself</h3>
        <RadioGroup value={verificationType} onValueChange={value => setValue('verificationType', value as 'individual' | 'business')}>
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="individual" id="individual" />
            <Label htmlFor="individual" className="text-sm">
              Individual (For Personal Use)
            </Label>
          </div>
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="business" id="business" />
            <Label htmlFor="business" className="text-sm">
              Business (for companies or organizations)
            </Label>
          </div>
        </RadioGroup>
        {errors.verificationType && <p className="text-sm text-red-500">{errors.verificationType.message}</p>}

        <p className="my-4 text-sm font-semibold text-red-600">
          ⚠️ Choose your type carefully! Once you are verified, you will not be able to change this option later.
        </p>
      </div>
    </div>
  )
}
