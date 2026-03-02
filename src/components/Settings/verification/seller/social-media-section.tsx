import { useFormContext } from 'react-hook-form'

import { CompleteVerificationFormValues } from '@/schemas/validation-schemas'
import { Facebook, Globe, Instagram, Linkedin, Twitter } from 'lucide-react'
import { InputField } from '../form-fields/input-field'

export function SocialMediaSection() {
  const {
    register,
    formState: { errors }
  } = useFormContext<CompleteVerificationFormValues>()

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold">Social Media Links</h2>
        <p className="mt-1 text-sm text-gray-600">You must be filled at least one link</p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <InputField
          label="LinkedIn"
          placeholder="LinkedIn"
          icon={<Linkedin className="h-4 w-4 text-blue-600" />}
          {...register('linkedin')}
          error={errors.linkedin?.message}
        />

        <InputField
          label="Facebook"
          placeholder="Facebook"
          icon={<Facebook className="h-4 w-4 text-blue-600" />}
          {...register('facebook')}
          error={errors.facebook?.message}
        />

        <InputField
          label="Instagram"
          placeholder="Instagram"
          icon={<Instagram className="h-4 w-4 text-pink-600" />}
          {...register('instagram')}
          error={errors.instagram?.message}
        />

        <InputField
          label="Twitter"
          placeholder="Twitter"
          icon={<Twitter className="h-4 w-4 text-blue-400" />}
          {...register('twitter')}
          error={errors.twitter?.message}
        />

        <div className="md:col-span-2">
          <InputField
            label="Portfolio"
            placeholder="Portfolio"
            icon={<Globe className="h-4 w-4 text-gray-600" />}
            {...register('portfolio')}
            error={errors.portfolio?.message}
          />
        </div>
      </div>
    </div>
  )
}
