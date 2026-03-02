'use client'

import InputField from '@/components/custom/input'
import Modal from '@/components/custom/modal'
import { Button } from '@/components/ui/button'
import { Form, FormControl, FormField, FormItem, FormLabel } from '@/components/ui/form'
import { useCreateSellerExperienceMutation, useUpdateSellerExperienceMutation } from '@/store/features/experience/experienceApi'
import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import * as z from 'zod'
import locationData from '../../../../../../../db/districts-cities-postal.json'

const formSchema = z.object({
  name: z
    .string()
    .trim()
    .optional()
    .superRefine((val, ctx) => {
      if (!val) return // Skip if empty/undefined

      if (val.length < 2) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Company name must be at least 2 characters'
        })
      }

      if (val.length > 50) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Company name cannot exceed 50 characters'
        })
      }

      if (!/^[a-zA-Z\u0900-\u0965\u0970-\u097F\s]*$/.test(val)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Company name should only contain letters and single spaces'
        })
      }

      if (/\s{3,}/.test(val)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Company name should not contain multiple consecutive spaces'
        })
      }
    }),
  position: z
    .string()
    .min(2, { message: 'Position must be at least 2 characters' })
    .max(50, { message: 'Position cannot exceed 50 characters' })
    .refine(val => /^[a-zA-Z\u0900-\u0965\u0970-\u097F\s]*$/.test(val), {
      message: 'Position should only contain letters and single spaces'
    }),
  // city: z
  //   .string()
  //   .min(1, { message: 'City is Required' })
  //   // .max(20, { message: 'City cannot exceed 20 characters' })
  //   .refine(val => /^[a-zA-Z\s]*$/.test(val), {
  //     message: 'City should only contain letters and single spaces'
  //   }),
  district: z.string().min(1, 'District is required'),
  city: z.string().min(1, 'City is required'),
  // website: z
  //   .string()
  //   .url({ message: 'Enter a valid URL (with or without http(s)://)' })
  //   .or(z.string().refine(val => /^(?:[a-zA-Z0-9-]+\.)+[a-zA-Z]{2,}(?:\/.*)?$/.test(val), { message: 'Enter a valid domain or URL' })),
  website: z
    .string()
    .trim()
    .optional()
    .refine(
      val => {
        if (!val) return true
        return (
          /^https?:\/\/.+/.test(val) || // full URL with http(s)://
          /^(?:[a-zA-Z0-9-]+\.)+[a-zA-Z]{2,}(?:\/.*)?$/.test(val) // domain only
        )
      },
      { message: 'Enter a valid domain or URL' }
    ),
  // yearsOfExperience: z.coerce
  //   .number()
  //   .min(0, { message: 'Must be a positive number' })
  //   .max(50, { message: 'Years of experience cannot exceed 50' })
  yearsOfExperience: z.coerce
    .number()
    .min(0.5, { message: 'Must be at least 0.5 years' })
    .max(50, { message: 'Years of experience cannot exceed 50' })
})

type ExperienceFormData = z.infer<typeof formSchema>

interface CreateAndEditModalProps {
  isOpen: boolean
  onClose: () => void
  currentExp?: any // or define a type for experience
}

interface Location {
  value: string
  label: string
  type: 'country' | 'city' | 'district'
}

export default function CreateAndEditExperienceModal({ isOpen, onClose, currentExp }: CreateAndEditModalProps) {
  const [updateSellerExp, { isLoading }] = useUpdateSellerExperienceMutation()
  const [createSellerExp, { isLoading: createLoading }] = useCreateSellerExperienceMutation()
  const [cityOptions, setCityOptions] = useState<Location[]>([])
  const districtOptions: Location[] = Object.keys(locationData).map(district => ({ value: district, label: district, type: 'district' }))

  const form = useForm<ExperienceFormData>({
    resolver: zodResolver(formSchema),
    defaultValues: currentExp
      ? currentExp
      : {
          name: '',
          position: '',
          city: '',
          website: '',
          yearsOfExperience: 1
        }
  })

  useEffect(() => {
    if (isOpen) {
      const currentCity = currentExp.city as string | undefined
      const matchedDistrict = currentCity
        ? (Object.entries(locationData).find(([_district, cities]: any) =>
            cities?.some((c: any) => String(c.city).toLowerCase() === String(currentCity).toLowerCase())
          )?.[0] as string | undefined)
        : undefined

      form.reset({
        name: currentExp.name ?? '',
        position: currentExp.position,
        district: matchedDistrict ?? '',
        city: currentExp.city,
        website: currentExp.website ?? '',
        yearsOfExperience: currentExp.yearsOfExperience
      })
    }
  }, [isOpen])

  const onSubmit = async (values: ExperienceFormData) => {
    // const updatedPayload = Object.fromEntries(Object.entries(values)?.map(([key, value]) => [key, value === '' ? null : value]))
    // const updatedPayload = Object.fromEntries(Object.entries(values)?.filter(([key, value]) => value !== ''))
    try {
      const payload = {
        name: values.name,
        position: values.position,
        city: values.city || values.district,
        website: values.website,
        yearsOfExperience: values.yearsOfExperience
      }

      if (currentExp) {
        const res = await updateSellerExp({ data: payload, id: currentExp.id }).unwrap()
        if (res?.error) {
          toast.error('Something went wrong')
          return
        }
        toast.success(`Experience updated successfully`)
        form.reset({
          name: '',
          position: '',
          city: '',
          website: '',
          yearsOfExperience: 1
        })
        onClose()
      } else {
        const res = await createSellerExp(payload).unwrap()
        if (res?.error) {
          toast.error('Something went wrong')
          return
        }
        toast.success(`Experience created successfully`)
        form.reset({
          name: '',
          position: '',
          city: '',
          website: '',
          yearsOfExperience: 1
        })
        onClose()
      }
    } catch (error) {
      toast.error('Something went wrong')
    }
  }

  const selectedDistrict = form.watch('district')

  useEffect(() => {
    if (selectedDistrict) {
      const options = (Object.entries(locationData).find(([district]) => district === selectedDistrict) as any)?.[1]?.map?.(
        (city: any) => ({
          value: city.city,
          label: city.city,
          type: 'city'
        })
      )
      setCityOptions(options)
      const currentCityValue = form.getValues('city')
      const cityStillValid = options?.some((opt: any) => opt.value === currentCityValue)
      if (!cityStillValid) {
        form.setValue('city', '')
      }
    } else {
      setCityOptions([])
      form.setValue('city', '')
    }
  }, [selectedDistrict])

  return (
    <Modal isOpen={isOpen} onClose={onClose} header={`${currentExp ? 'Edit' : 'Add'} Experience`}>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="mt-5 space-y-4">
          {['name', 'position', 'district', 'city', 'website', 'yearsOfExperience'].map(field => (
            <FormField
              key={field}
              control={form.control}
              name={field as keyof ExperienceFormData}
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="capitalize">
                    {field.name === 'name'
                      ? 'Company (Optional)'
                      : field.name === 'yearsOfExperience'
                        ? 'Years Of Experience'
                        : field.name === 'website'
                          ? 'Website (Optional)'
                          : field.name}
                    {field.name !== 'name' && field.name !== 'website' && <span className="pl-0.5 text-red-500">*</span>}
                  </FormLabel>
                  <FormControl>
                    {field.name === 'district' ? (
                      <InputField
                        name="district"
                        // type="react-select"
                        maxSelectionLimit={1}
                        type="select"
                        // label="City"
                        placeholder="Select district"
                        defaultInputValue={field.value}
                        options={districtOptions as any}
                        readOnly={false}
                        className="z-30"
                      />
                    ) : field.name === 'city' ? (
                      <InputField
                        name="city"
                        type="select"
                        // label="City"
                        disabled={!selectedDistrict}
                        placeholder="Select city"
                        defaultInputValue={field.value}
                        options={cityOptions as any}
                        readOnly={false}
                        className="z-20"
                      />
                    ) : (
                      <InputField {...field} type={field.name === 'yearsOfExperience' ? 'number' : 'text'} />
                    )}
                  </FormControl>
                </FormItem>
              )}
            />
          ))}
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? 'Loading...' : currentExp ? 'Update' : 'Create'}
            </Button>
          </div>
        </form>
      </Form>
    </Modal>
  )
}
