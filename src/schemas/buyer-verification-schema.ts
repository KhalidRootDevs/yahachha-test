import { z } from 'zod'

export const buyerVerificationSchema = z
  .object({
    verificationType: z.enum(['individual', 'business'], {
      required_error: 'Please select a verification type'
    }),
    avatar: z.union([z.string(), z.instanceof(File), z.null()]),
    // Individual fields (conditionally required)
    name: z.string().optional(),
    gender: z.string().optional(),
    bio: z.string().optional(),

    // Business fields (conditionally required)
    businessName: z.string().optional(),
    businessType: z.string().optional(),
    companyDescription: z.string().optional(),

    // Temporary address fields (always required)
    tempProvinceId: z.string().min(1, { message: 'Please select your Province' }),
    tempDistrictId: z.string().min(1, { message: 'Please select your District ' }),
    tempMunicipalityId: z.string().min(1, { message: 'Please select your Municipality' }),
    tempWardNo: z
      .string()
      .trim()
      .min(1, { message: 'Please enter Ward No' })
      .max(5, { message: 'Ward number must be less than 6 characters' })
      .regex(/^[a-zA-Z0-9\u0900-\u097F]+$/, {
        message: 'Ward number can only contain letters and numbers'
      }),
    tempHouseNo: z
      .string()
      .trim()
      .min(1, { message: 'House number is required' })
      .max(20, { message: 'House number must be less than or equal to 20 characters' })
      .regex(/^[A-Za-z0-9\u0900-\u097F\-\/\.]+$/, {
        message: 'Please enter a valid house number.'
      })
      .optional()
      .or(z.literal('')),
    tempNearbyLandmark: z
      .string()
      .trim()
      .optional()
      .refine(val => !val || val.length >= 3, {
        message: 'Nearby landmark must be at least 3 characters'
      })
      .refine(val => !val || val.length <= 100, {
        message: 'Nearby landmark must be less than or equal to 100 characters'
      })
      .refine(val => !val || /^[A-Za-z0-9\u0900-\u097F,\-\s]+$/.test(val), {
        message: 'Please enter a valid landmark.'
      }),
    // Same-as-permanent flag
    sameAsTemp: z.boolean().default(false),

    // Permanent address fields (conditionally required)
    permProvinceId: z.string().optional(),
    permDistrictId: z.string().optional(),
    permMunicipalityId: z.string().optional(),
    permWardNo: z.string().optional(),
    permHouseNo: z.string().optional(),
    permNearbyLandmark: z.string().optional(),

    // Bank details (always required)
    bankName: z
      .string()
      .trim()
      .min(1, { message: 'Bank name is required' })
      .max(100, { message: 'Bank name must be less than 100 characters' }),
    // .regex(/^[a-zA-Z0-9\s&.]+$/, {
    //   message: 'Bank name can only contain letters, numbers, spaces, &, and periods'
    // })
    branchName: z
      .string()
      .trim()
      .min(1, { message: 'Branch name is required' })
      .max(100, { message: 'Branch name must be less than 100 characters' })
      .regex(/^[a-zA-Z0-9\u0900-\u097F\s&.'-]+$/, {
        message: 'Branch name can only contain letters, numbers, and punctuation'
      }),

    accountHolderName: z
      .string()
      .trim()
      .min(1, { message: 'Account holder name is required' })
      .max(100, { message: 'Account holder name must be less than 100 characters' })
      .regex(/^[a-zA-Z\u0900-\u0965\u0970-\u097F\s'-]+$/, {
        message: 'Account holder name can only contain letters, spaces, hyphens, and apostrophes'
      }),
    accountNumber: z
      .string()
      .trim()
      .min(1, { message: 'Account number is required' })
      .max(20, { message: 'Account number must be less than 20 digits' })
      .regex(/^[A-Z0-9]+$/, {
        message: 'Account number must only contain digits'
      })
  })
  .superRefine((data, ctx) => {
    // 🔹 Type-based conditional validation
    if (data.verificationType === 'individual') {
      // name validation==>
      const name = data.name?.trim()

      if (!name) {
        ctx.addIssue({
          code: 'custom',
          path: ['name'],
          message: 'Full Name is required'
        })
      } else if (name.length < 3) {
        ctx.addIssue({
          code: 'custom',
          path: ['name'],
          message: 'Full Name must be at least 3 characters'
        })
      } else if (name.length > 30) {
        ctx.addIssue({
          code: 'custom',
          path: ['name'],
          message: 'Full Name must be less than or equal to 30 characters'
        })
      } else if (!/^[A-Za-z\u0900-\u0965\u0970-\u097F\s'-]+$/.test(name)) {
        ctx.addIssue({
          code: 'custom',
          path: ['name'],
          message: "Full Name can only contain letters, spaces, hyphens (-), and apostrophes (')"
        })
      }

      if (!data.gender || data.gender.trim() === '') {
        ctx.addIssue({
          code: 'custom',
          path: ['gender'],
          message: 'Gender is required'
        })
      }

      // bio validation==>
      const bio = JSON.stringify(data?.bio)

      if (bio && bio !== '""') {
        if (bio.length < 250) {
          ctx.addIssue({
            code: 'custom',
            path: ['bio'],
            message: 'Bio must be at least 250 characters long'
          })
        } else if (bio.length > 800) {
          ctx.addIssue({
            code: 'custom',
            path: ['bio'],
            message: 'Bio must be less than 800 characters'
          })
        }
      }
    }

    if (data.verificationType === 'business') {
      //  business name validation==>
      const businessName = data.businessName?.trim()
      if (!businessName) {
        ctx.addIssue({
          code: 'custom',
          path: ['businessName'],
          message: 'Please Enter Your Business Name'
        })
      } else if (businessName.length < 2) {
        ctx.addIssue({
          code: 'custom',
          path: ['businessName'],
          message: 'Business Name must be at least 2 characters'
        })
      } else if (businessName.length > 49) {
        ctx.addIssue({
          code: 'custom',
          path: ['businessName'],
          message: 'Business Name must be less than 50 characters'
        })
      } else if (!/^[A-Za-z\u0900-\u0965\u0970-\u097F\s'-]+$/.test(businessName)) {
        ctx.addIssue({
          code: 'custom',
          path: ['businessName'],
          message: "Business Name can only contain letters, spaces, hyphens (-), and apostrophes (')"
        })
      }

      if (!data.businessType || data.businessType.trim() === '') {
        ctx.addIssue({
          code: 'custom',
          path: ['businessType'],
          message: 'Please select your business type'
        })
      }

      // business description validation==>
      const companyDescription = JSON.stringify(data.companyDescription)

      if (companyDescription && companyDescription !== '""') {
        if (data.companyDescription && data.companyDescription.trim() !== '' && data.companyDescription.trim().length < 250) {
          ctx.addIssue({
            code: 'custom',
            path: ['companyDescription'],
            message: 'Company Description Must be at least 250 characters long'
          })
        }
        if (companyDescription && companyDescription.length < 250) {
          ctx.addIssue({
            code: 'custom',
            path: ['companyDescription'],
            message: 'Company Description Must be at least 250 characters long'
          })
        }

        if (companyDescription && companyDescription.length > 800) {
          ctx.addIssue({
            code: 'custom',
            path: ['companyDescription'],
            message: 'Company Description Must be at less than 800 characters'
          })
        }
      }
    }

    // 🔹 Conditional permanent address validation
    if (!data.sameAsTemp) {
      if (!data.permProvinceId || data.permProvinceId.trim() === '') {
        ctx.addIssue({
          code: 'custom',
          path: ['permProvinceId'],
          message: 'Please select your Province'
        })
      }
      if (!data.permDistrictId || data.permDistrictId.trim() === '') {
        ctx.addIssue({
          code: 'custom',
          path: ['permDistrictId'],
          message: 'Please select your District'
        })
      }
      if (!data.permMunicipalityId || data.permMunicipalityId.trim() === '') {
        ctx.addIssue({
          code: 'custom',
          path: ['permMunicipalityId'],
          message: 'Please select your Municipality'
        })
      }
      // ---------------- permWardNo ----------------
      const permWardNo = data.permWardNo?.trim()

      if (!permWardNo) {
        ctx.addIssue({
          code: 'custom',
          path: ['permWardNo'],
          message: 'Please enter Ward No. '
        })
      } else if (permWardNo.length > 5) {
        ctx.addIssue({
          code: 'custom',
          path: ['permWardNo'],
          message: 'Ward number must be less than 5 characters'
        })
      } else if (!/^[a-zA-Z0-9\u0900-\u097F]+$/.test(permWardNo)) {
        ctx.addIssue({
          code: 'custom',
          path: ['permWardNo'],
          message: 'Ward number can only contain letters and numbers'
        })
      }

      // ---------------- permHouseNo ----------------
      const permHouseNo = data.permHouseNo?.trim()

      if (permHouseNo) {
        if (permHouseNo.length > 10) {
          ctx.addIssue({
            code: 'custom',
            path: ['permHouseNo'],
            message: 'House number must be less than or equal to 10 characters'
          })
        } else if (!/^[A-Za-z0-9\u0900-\u097F\-\/\.]+$/.test(permHouseNo)) {
          ctx.addIssue({
            code: 'custom',
            path: ['permHouseNo'],
            message: 'Please enter a valid house number.'
          })
        }
      }

      // ---------------- permNearbyLandmark ----------------
      const permNearbyLandmark = data.permNearbyLandmark?.trim()

      if (permNearbyLandmark) {
        if (permNearbyLandmark.length < 3) {
          ctx.addIssue({
            code: 'custom',
            path: ['permNearbyLandmark'],
            message: 'Nearby landmark must be at least 3 characters long'
          })
        } else if (permNearbyLandmark.length > 20) {
          ctx.addIssue({
            code: 'custom',
            path: ['permNearbyLandmark'],
            message: 'Nearby landmark must be less than or equal to 20 characters'
          })
        } else if (!/^[A-Za-z0-9\u0900-\u097F,\-\s]+$/.test(permNearbyLandmark)) {
          ctx.addIssue({
            code: 'custom',
            path: ['permNearbyLandmark'],
            message: 'Please enter a valid landmark.'
          })
        }
      }
    }

    // for avatar::
    if (!data.avatar || (typeof data.avatar === 'string' && data.avatar.trim() === '')) {
      ctx.addIssue({
        code: 'custom',
        path: ['avatar'],
        message: 'Profile image is required'
      })
    }
  })

export type BuyerVerificationFormValues = z.infer<typeof buyerVerificationSchema>
