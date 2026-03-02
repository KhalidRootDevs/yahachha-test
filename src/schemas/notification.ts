import { z } from 'zod'

export const notificationSchema = z.object({
  id: z.string().optional(),
  title: z.string().trim().min(1, 'Title is required').max(65, 'The title must not exceed 65 characters'),
  body: z.string().trim().min(1, 'Body is required').max(240, 'Body must not exceed 240 characters'),
  imageType: z.enum(['upload', 'url']).optional(),
  image: z.union([z.string(), z.instanceof(File)]).optional(),
  type: z.enum(['in_app', 'url']),
  actionUrl: z.string().optional(),
  createdAt: z.coerce.number().optional()
})

export type Notification = z.infer<typeof notificationSchema>

export const notificationAdminFormSchema = z.object({
  userId: z.string().optional(),
  all: z.boolean().default(false),
  role: z.enum(['buyer', 'seller', 'all']).default('all'),
  title: z
    .string()
    .min(1, 'Title is required')
    .min(3, 'Title must be at least 3 characters')
    .max(255, 'Title cannot exceed 255 characters'),
  message: z
    .string()
    .min(1, 'Message is required')
    .min(10, 'Message must be at least 10 characters')
    .max(1200, 'Message cannot exceed 1200 characters'),
  type: z.enum(['default', 'success', 'warning', 'error']).default('default'),
  imageFile: z
    .any()
    .optional()
    .refine(
      value => {
        // If no file, it's valid (optional)
        if (!value) return true
        // If it's a File object, validate it
        if (value instanceof File) {
          const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp']
          return validTypes.includes(value.type) && value.size <= 2 * 1024 * 1024 // 2MB
        }
        return false
      },
      {
        message: 'Image must be PNG, JPG, JPEG, or WEBP and less than 2MB'
      }
    )
})

export type NotificationFormValues = z.infer<typeof notificationAdminFormSchema>
