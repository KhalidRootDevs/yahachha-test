import { Label } from '@/components/ui/label'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Controller, useFormContext } from 'react-hook-form'

const BuyerVerificationType = () => {
  const { control } = useFormContext()
  return (
    <div>
      {/* title */}
      <div>
        <h4 className="text-lg font-semibold text-black md:text-xl">Choose Your Verification Type</h4>
      </div>
      {/* description */}
      <div className="mt-2 space-y-2 text-sm text-black md:mt-3">
        <p className="font-semibold">Please select whether you're registering as an Individual or a Business.</p>
        <p>Each option has different required fields. Your account will be verified based on this selection.</p>
      </div>

      <div className="mt-3 md:mt-6">
        <Label className="mb-4 block text-base font-medium">Choose yourself</Label>

        <Controller
          name="verificationType"
          control={control}
          render={({ field }) => (
            <RadioGroup className="flex flex-col gap-3 md:flex-row md:gap-6" onValueChange={field.onChange} value={field.value}>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="individual" id="individual" />
                <Label className="text-sm" htmlFor="individual">
                  Individual (For Personal Use)
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="business" id="business" />
                <Label className="text-sm" htmlFor="business">
                  Business (for companies or organizations)
                </Label>
              </div>
            </RadioGroup>
          )}
        />
        <p className="my-4 text-sm font-semibold text-red-600">
          ⚠️ Choose your type carefully! Once you are verified, you will not be able to change this option later.
        </p>
      </div>
    </div>
  )
}

export default BuyerVerificationType
