'use client'

import { CompleteVerificationFormValues } from '@/schemas/validation-schemas'
import { useEffect } from 'react'
import { Controller, useFormContext } from 'react-hook-form'
import { FileUploadField } from '../form-fields/file-upload-field'
import { InputField } from '../form-fields/input-field'

// import   CustomInput from '@/components/custom/input'
import { formatDateToLocalISO, InputCalendar } from '../form-fields/input-calendar'
import { SelectField } from '../form-fields/select-field'

const documentTypes = [
  { value: 'citizenship', label: 'Citizenship' },
  { value: 'nationalId', label: 'National ID' }
]

const genderOptions = [
  { value: 'male', label: 'Male' },
  { value: 'female', label: 'Female' },
  { value: 'others', label: 'Others' }
]

export function PersonalInfoSection() {
  const {
    control,
    register,
    setValue,
    watch,
    formState: { errors }
  } = useFormContext<CompleteVerificationFormValues>()

  const documentType = watch('documentType')
  const gender = watch('gender')
  const dateOfBirthInput = watch('dateOfBirth')
  const issuedDateInput = watch('issuedDate')
  const panVatInputNumber = watch('panVatNumber')

  useEffect(() => {
    if (!panVatInputNumber) {
      setValue('panVatCertificate', null)
    }
  }, [panVatInputNumber, setValue])

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold">ID Verification Guidelines</h2>
        <p className="mt-1 text-sm text-gray-600">To verify your identity, please upload one of the following accepted documents:</p>
      </div>

      <SelectField
        label="Select Your Document"
        placeholder="Select an Option"
        options={documentTypes}
        value={documentType}
        onValueChange={value => setValue('documentType', value, { shouldValidate: true })}
        error={errors.documentType?.message}
        required
      />

      <div className="rounded-lg bg-blue-50 p-4">
        <p className="text-sm text-blue-800">
          <strong>Please enter your information exactly as it appears on your selected ID document.</strong>
          Ensure all details match your ID exactly—mismatched info may cause verification failure.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <InputField label="Name" placeholder="Your Name" {...register('name')} error={errors.name?.message} required />
        <InputCalendar
          required
          value={dateOfBirthInput ?? null}
          onChange={date => {
            const formatted = date ? formatDateToLocalISO(date) : ''
            setValue('dateOfBirth', formatted, { shouldValidate: true, shouldTouch: true })
          }}
          label="Date of Birth"
          disabled={date => {
            const today = new Date()
            today.setHours(0, 0, 0, 0)
            return date > today
          }}
          name="dateOfBirth"
          error={errors.dateOfBirth?.message}
        />

        <SelectField
          label="Gender"
          placeholder="Select"
          options={genderOptions}
          value={gender}
          onValueChange={value => setValue('gender', value as 'male' | 'female' | 'others')}
          error={errors.gender?.message}
          required
        />

        <Controller
          name="documentationNumber"
          control={control}
          render={({ field }) => (
            <InputField
              type="text"
              label="Documentation Number"
              placeholder="Enter Documentation Number"
              value={field.value}
              onChange={e => {
                const value = e.target.value

                // Check if value contains only English digits with '-' or only Nepali digits with '-'
                const englishWithDash = /^[0-9\-]*$/.test(value) && !/--+/.test(value)
                const nepaliWithDash = /^[\u0966-\u096F\-]*$/.test(value) && !/--+/.test(value)

                // Check if value contains only English digits with '/' or only Nepali digits with '/'
                const englishWithSlash = /^[0-9\/]*$/.test(value) && !/\/\/+/.test(value)
                const nepaliWithSlash = /^[\u0966-\u096F\/]*$/.test(value) && !/\/\/+/.test(value)

                // Check if value contains only English digits or only Nepali digits (no separators)
                const englishOnly = /^[0-9]*$/.test(value)
                const nepaliOnly = /^[\u0966-\u096F]*$/.test(value)

                if (englishWithDash || nepaliWithDash || englishWithSlash || nepaliWithSlash || englishOnly || nepaliOnly) {
                  field.onChange(value)
                }
              }}
              error={errors.documentationNumber?.message}
              required
            />
          )}
        />

        <InputField label="Issued By" placeholder="Govt. of Nepal" {...register('issuedBy')} error={errors.issuedBy?.message} required />

        <InputCalendar
          value={issuedDateInput ?? null}
          onChange={date => {
            const formatted = date ? formatDateToLocalISO(date) : ''
            setValue('issuedDate', formatted, { shouldValidate: true, shouldTouch: true })
          }}
          required
          label="Issued Date"
          name="issuedDate"
          error={errors.issuedDate?.message}
        />
        <div className="md:col-span-2">
          <InputField
            label="PAN Number (Optional)"
            placeholder="Enter Pan Number"
            {...register('panVatNumber')}
            error={errors.panVatNumber?.message}
          />
        </div>
        {panVatInputNumber && (
          <div className="md:col-span-2">
            <Controller
              name="panVatCertificate"
              control={control}
              render={({ field }) => (
                <FileUploadField
                  label="PAN Certificate"
                  value={field.value}
                  onChange={field.onChange}
                  error={errors.panVatCertificate?.message as string}
                  disabled={!panVatInputNumber}
                />
              )}
            />
          </div>
        )}
      </div>
    </div>
  )
}
