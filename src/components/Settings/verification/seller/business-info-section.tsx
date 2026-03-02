'use client'

import { CompleteVerificationFormValues } from '@/schemas/validation-schemas'
import { Controller, useFormContext } from 'react-hook-form'
import { FileUploadField } from '../form-fields/file-upload-field'
import { InputField } from '../form-fields/input-field'
import { SelectField } from '../form-fields/select-field'

const businessTypes = [
  { value: 'public', label: 'Public Limited Company' },
  { value: 'private', label: 'Private Limited Company' },
  { value: 'sole_proprietor', label: 'Sole Proprietorship' }
]

const idTypes = [
  { value: 'citizenship', label: 'Citizenship' },
  { value: 'nationalId', label: 'National ID' }
]

export function BusinessInfoSection() {
  const {
    register,
    setValue,
    watch,
    control,
    formState: { errors }
  } = useFormContext<CompleteVerificationFormValues>()

  const businessType = watch('businessType')
  const authorizedPersonIdType = watch('authorizedPersonIdType')

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold">ID Verification Guidelines</h2>
        <p className="mt-1 text-sm text-gray-600">To verify your identity, please upload one of the following accepted documents:</p>
      </div>

      <div className="rounded-lg bg-blue-50 p-4">
        <p className="text-sm text-blue-800">
          <strong>Please enter your information exactly as it appears on your selected ID document.</strong>
          Ensure all details match your ID exactly—mismatched info may cause verification failure.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <InputField
          label="Business Name"
          placeholder="Your Name"
          {...register('businessName')}
          error={errors.businessName?.message}
          required
        />

        <InputField
          label="Company Registration Number"
          placeholder="Enter Company Registration Number "
          {...register('companyRegistrationNumber')}
          error={errors.companyRegistrationNumber?.message}
          required
        />

        <InputField
          label="PAN/VAT Number"
          placeholder="Enter PAN/VAT Number"
          {...register('businessPanVatNumber')}
          error={errors.businessPanVatNumber?.message}
          required
        />

        <SelectField
          label="Business Type"
          placeholder="Select an option"
          options={businessTypes}
          value={businessType}
          onValueChange={value => setValue('businessType', value, { shouldValidate: true })}
          error={errors.businessType?.message}
          required
        />

        <InputField
          label="Authorized Person Name"
          placeholder="Enter Authorized Person Name"
          {...register('authorizedPersonName')}
          error={errors.authorizedPersonName?.message}
          required
        />

        <SelectField
          label="Authorized Person ID Type"
          placeholder="Select an option"
          options={idTypes}
          value={authorizedPersonIdType}
          onValueChange={value => setValue('authorizedPersonIdType', value, { shouldValidate: true })}
          error={errors.authorizedPersonIdType?.message}
          required
        />
      </div>

      {/* Business Document Uploads */}
      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <Controller
            name="companyRegCertificate"
            control={control}
            render={({ field }) => (
              <FileUploadField
                label="Company Reg. Certificate"
                value={field.value}
                onChange={field.onChange}
                error={errors.companyRegCertificate?.message as string}
                required
              />
            )}
          />

          <Controller
            name="businessPanVatCertificate"
            control={control}
            render={({ field }) => (
              <FileUploadField
                label="PAN/VAT Certificate"
                value={field.value}
                onChange={field.onChange}
                error={errors.businessPanVatCertificate?.message as string}
                required
              />
            )}
          />

          <Controller
            name="representativeIdFront"
            control={control}
            render={({ field }) => (
              <FileUploadField
                label="Representative ID Front"
                value={field.value}
                onChange={field.onChange}
                error={errors.representativeIdFront?.message as string}
                required
              />
            )}
          />

          <Controller
            name="representativeIdBack"
            control={control}
            render={({ field }) => (
              <FileUploadField
                label="Representative ID Back"
                value={field.value}
                onChange={field.onChange}
                error={errors.representativeIdBack?.message as string}
                required
              />
            )}
          />
        </div>

        <Controller
          name="companyBoardMinute"
          control={control}
          render={({ field }) => (
            <FileUploadField
              label="Company Board Minute"
              value={field.value}
              onChange={field.onChange}
              error={errors.companyBoardMinute?.message as string}
              required
              sampleDownload
              imageUrl={'/images/selfie_with_id.webp'}
            />
          )}
        />
      </div>
    </div>
  )
}
