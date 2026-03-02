import { BuyerVerificationFormValues } from '@/schemas/buyer-verification-schema'
import { useFormContext } from 'react-hook-form'
import { InputField } from '../form-fields/input-field'
import { SelectField } from '../form-fields/select-field'
import { TextAreaField } from '../form-fields/textarea-field'
import BuyerPhotoUploadContainer from './buyer-photo-upload-container'

const BuyerProfileInformation = () => {
  const {
    register,
    watch,
    setValue,
    formState: { errors }
  } = useFormContext<BuyerVerificationFormValues>()
  const selectedType = watch('verificationType')
  const genderOptions = [
    {
      label: 'Male',
      value: 'male'
    },
    {
      label: 'Female',
      value: 'female'
    }
  ]
  const businessType = [
    {
      label: 'Sole Proprietor',
      value: 'sole_proprietor'
    },
    {
      label: 'Private',
      value: 'private'
    },
    {
      label: 'Public',
      value: 'public'
    }
  ]

  //watch values:
  const gender = watch('gender')
  const bio = watch('bio')
  const businessTypeValue = watch('businessType')
  const companyDescription = watch('companyDescription')

  return (
    <div className="rounded-md border border-black/10 p-5">
      {/* <UserProfileUploadImageForm user={user} /> */}
      <BuyerPhotoUploadContainer />

      {/* forms */}
      {selectedType === 'individual' ? (
        // for individual:
        <div className="mt-3 w-full space-y-2 md:mt-6 lg:mt-8">
          <div className="grid w-full grid-cols-1 items-start gap-5 md:grid-cols-2">
            <InputField
              className="w-full"
              type="text"
              required
              {...register('name')}
              label="Full Name"
              placeholder="Enter Your Name"
              error={errors.name?.message}
            />
            <SelectField
              label="Gender"
              placeholder="Select Gender"
              options={genderOptions as any}
              value={gender}
              onValueChange={value => setValue('gender', value, { shouldValidate: true })}
              error={errors.gender?.message}
              required
            />
          </div>
          <TextAreaField
            label="Short Bio (Optional)"
            placeholder="Write here..."
            rows={4}
            value={bio}
            onChange={(e: any) => setValue('bio', e.target.value, { shouldValidate: true })}
            error={errors.bio?.message}
          />
        </div>
      ) : (
        // for business:
        <div className="mt-8 w-full space-y-2">
          <div className="grid w-full grid-cols-1 items-start gap-5 md:grid-cols-2">
            <InputField
              className="w-full"
              type="text"
              required
              {...register('businessName')}
              label="Business Name"
              placeholder="Enter Your Business Name"
              error={errors.businessName?.message}
            />

            <SelectField
              label="Business Type"
              placeholder="Select "
              options={businessType as any}
              value={businessTypeValue}
              onValueChange={value => setValue('businessType', value, { shouldValidate: true })}
              error={errors.businessType?.message}
              required
            />
          </div>

          <TextAreaField
            rows={4}
            label="Company Description (Optional)"
            placeholder="Enter your company description"
            value={companyDescription}
            onChange={(e: any) => setValue('companyDescription', e.target.value, { shouldValidate: true })}
            error={errors.companyDescription?.message}
          />
        </div>
      )}
    </div>
  )
}

export default BuyerProfileInformation
