import { JOB } from '@/components/forms/constants'
import { z } from 'zod'

export type FormData = {
  title: string
  categoryId: { value: string; label: string }
  budget: string
  subCategories: { value: string; label: string }[]
  description: string
  paymentType: 'hourly' | 'fixed'
  minAmount: number
  maxAmount: number
  fixedAmount: number
  expertise: 'entry' | 'intermediate' | 'expert'
  lat?: number
  lng?: number
  place?: string
  city?: string
  country?: string
}

// Step 1 schema - Title and Category
const stepOneSchema = z.object({
  title: z
    .string()
    .nonempty({ message: 'Title is required' })
    .min(JOB.TITLE.MIN, { message: `Title must be at least ${JOB.TITLE.MIN} characters long` })
    .max(JOB.TITLE.MAX, { message: `Title cannot exceed ${JOB.TITLE.MAX} characters` })
    .refine(val => !/\s{4,}/.test(val), {
      message: 'Title should not contain multiple consecutive spaces'
    }),
  categoryId: z.object({
    value: z.string().min(1, { message: 'Category is required' }),
    label: z.string().min(1, { message: 'Category is required' })
  }),
  subCategories: z
    .array(
      z.object({
        value: z.string(),
        label: z.string()
      })
    )
    .min(1, { message: 'At least one skill is required' })
})

// Step 2 schema - Description and Location
const stepTwoSchema = z.object({
  description: z
    .string()
    .min(JOB.DESCRIPTION.MIN, { message: `Description must be at least ${JOB.DESCRIPTION.MIN} characters long` })
    .max(JOB.DESCRIPTION.MAX, { message: `Description cannot exceed ${JOB.DESCRIPTION.MAX} characters` }),
  lat: z.number({ required_error: 'Location is required' }),
  lng: z.number({ required_error: 'Location is required' }),
  place: z.string().min(1, { message: 'Location is required. Please select from Google suggestions.' }),
  city: z.string().optional(),
  country: z.string().optional()
})

// Step 3 schema - Budget
const stepThreeSchema = z.object({
  paymentType: z.enum(['hourly', 'fixed']),
  minAmount: z.coerce.number().optional(),
  maxAmount: z.coerce.number().optional(),
  fixedAmount: z.coerce.number().optional()
})

// Step 4 schema - Experience
const stepFourSchema = z.object({
  expertise: z.enum(['entry', 'intermediate', 'expert'])
})

// Export schemas for each step
export const stepSchemas = {
  1: stepOneSchema,
  2: stepTwoSchema,
  3: stepThreeSchema,
  4: stepFourSchema
}

// Complete schema for the entire form
export const formSchema = stepOneSchema.merge(stepTwoSchema).merge(stepThreeSchema).merge(stepFourSchema)
