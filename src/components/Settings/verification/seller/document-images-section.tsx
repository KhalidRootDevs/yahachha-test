'use client'

import { CompleteVerificationFormValues } from '@/schemas/validation-schemas'
import { Controller, useFormContext } from 'react-hook-form'
import { FileUploadField } from '../form-fields/file-upload-field'

export function DocumentImagesSection() {
  const {
    control,
    formState: { errors }
  } = useFormContext<CompleteVerificationFormValues>()

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <Controller
          name="frontImage"
          control={control}
          render={({ field }) => (
            <FileUploadField
              label="Document front image"
              value={field.value}
              onChange={field.onChange}
              error={errors.frontImage?.message as string}
              required
            />
          )}
        />

        <Controller
          name="backImage"
          control={control}
          render={({ field }) => (
            <FileUploadField
              label="Document back image"
              value={field.value}
              onChange={field.onChange}
              error={errors.backImage?.message as string}
              required
            />
          )}
        />
      </div>

      <Controller
        name="selfieImage"
        control={control}
        render={({ field }) => (
          <FileUploadField
            label="Selfie with ID"
            value={field.value}
            onChange={field.onChange}
            error={errors.selfieImage?.message as string}
            required
            example
            imageUrl={'/images/selfie_with_id.webp'}
          />
        )}
      />
    </div>
  )
}
