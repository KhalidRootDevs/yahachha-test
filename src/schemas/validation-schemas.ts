import { z } from 'zod'

/* ----------  keep the old helpers  ---------- */
const fileSchema = z
  .custom<File[]>(val => Array.isArray(val) && val[0] instanceof File, {
    message: 'File is required'
  })
  .refine(f => f.length > 0, 'File is required')
  .refine(f => f[0].size <= 5_000_000, 'File size should be less than 5 MB')
  .refine(f => ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'].includes(f[0].type), 'Only JPEG, PNG and WEBP files are allowed')

const urlSchema = z
  .string()
  .min(1, 'Must be a valid image URL')
  .refine(u => /\.(jpe?g|png|webp)$/i.test(u), 'URL must point to an image')

// Create optional file schema that accepts undefined/null
const optionalFileSchema = z
  .custom<File[] | undefined | null>(val => {
    if (val === undefined || val === null) return true
    return Array.isArray(val) && (val.length === 0 || val[0] instanceof File)
  })
  .optional()

const optionalUrlSchema = z.string().optional()

const imageFieldSchema = z.union([optionalFileSchema, optionalUrlSchema]).optional()

export const completeVerificationSchema = z
  .object({
    /* ----- common fields (always required) ----- */
    verificationType: z.enum(['individual', 'business']),
    tempProvinceId: z.string().min(1, 'Please select your Province'),
    tempDistrictId: z.string().min(1, 'Please select your District'),
    tempMunicipalityId: z.string().min(1, 'Please select your Municipality'),
    tempWardNo: z
      .string()
      .trim()
      .min(1, { message: 'Please enter Ward No' })
      .max(5, { message: 'Ward number must be less than or equal to 5 characters' })
      .regex(/^[a-zA-Z0-9\u0900-\u097F]+$/, {
        message: 'Ward number can only contain letters and numbers'
      }),
    tempHouseNo: z
      .string()
      .trim()
      .min(1, { message: 'House number is required' })
      .max(10, { message: 'House number must be less than or equal to 10 characters' })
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
      .refine(val => !val || val.length <= 20, {
        message: 'Nearby landmark must be less than or equal to 20 characters'
      })
      .refine(val => !val || /^[A-Za-z0-9\u0900-\u097F,\-\s]+$/.test(val), {
        message: 'Please enter a valid landmark.'
      }),

    sameAsTemp: z.boolean().default(false),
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
    // }),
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
        message: 'Bank number must be only uppercase letters and numbers'
      }),

    // linkedin: z.string().url().optional().or(z.literal('')),
    // facebook: z.string().url().optional().or(z.literal('')),
    // instagram: z.string().url().optional().or(z.literal('')),
    // twitter: z.string().url().optional().or(z.literal('')),
    // portfolio: z.string().url().optional().or(z.literal('')),

    linkedin: z
      .string()
      .optional()
      // normalize to include protocol for url() check
      .transform(v => (v && !/^https?:\/\//i.test(v) ? `https://${v}` : v))
      // 1) Validate URL format (supports with/without protocol) with linkedin domain
      .refine(
        v => {
          if (!v) return true
          const { hostname } = new URL(v)
          const h = hostname.toLowerCase()
          return z.string().url().safeParse(v).success && (h === 'linkedin.com' || h.endsWith('.linkedin.com'))
        },
        { message: 'Please provide a valid LinkedIn profile URL (e.g., https://linkedin.com/in/your-username)' }
      )
      // 2) Must include a profile path with username: /in/{username}
      .refine(
        v => {
          if (!v) return true
          try {
            const url = new URL(v)
            const normalizedPath = url.pathname.replace(/\/+$/, '')
            const hasUsernamePath = /^\/in\/[A-Za-z0-9-]{1,}$/i.test(normalizedPath)
            return hasUsernamePath
          } catch {
            return false
          }
        },
        { message: 'Include your profile username in the path, (e.g., https://linkedin.com/in/your-username)' }
      )
      // 3) Username itself must be valid per LinkedIn rules
      .refine(
        v => {
          if (!v) return true
          try {
            const url = new URL(v)
            const normalizedPath = url.pathname.replace(/\/+$/, '')
            const username = normalizedPath.split('/').pop() || ''
            return /^[a-zA-Z0-9-]{3,100}$/.test(username)
          } catch {
            return false
          }
        },
        { message: 'LinkedIn username must be 3-100 characters: letters, numbers, hyphens only' }
      ),
    facebook: z
      .string()
      .optional()
      // normalize to include protocol for url() check
      .transform(v => (v && !/^https?:\/\//i.test(v) ? `https://${v}` : v))
      // 1) Validate URL format with facebook domain (facebook.com or fb.com)
      .refine(
        v => {
          if (!v) return true
          try {
            const url = new URL(v)
            const h = url.hostname.toLowerCase()
            const isFb = h === 'facebook.com' || h.endsWith('.facebook.com') || h === 'fb.com' || h.endsWith('.fb.com')
            return z.string().url().safeParse(v).success && isFb
          } catch {
            return false
          }
        },
        { message: 'Please provide a valid Facebook profile URL (e.g., https://facebook.com/your.username)' }
      )
      // 2) Must include a single profile path segment with username
      .refine(
        v => {
          if (!v) return true
          try {
            const { pathname } = new URL(v)
            const normalizedPath = pathname.replace(/\/+$/, '')
            const segments = normalizedPath.replace(/^\//, '').split('/')
            return segments.length === 1 && !!segments[0]
          } catch {
            return false
          }
        },
        { message: 'Include your profile username in the path (e.g., https://facebook.com/your.username)' }
      )
      // 3) Username must match Facebook rules: ^(?!.*\\.\\.)[a-zA-Z0-9.]{5,50}$
      .refine(
        v => {
          if (!v) return true
          try {
            const { pathname } = new URL(v)
            const username = pathname.replace(/\/+$/, '').replace(/^\//, '')
            return /^(?!.*\.\.)[a-zA-Z0-9.]{5,50}$/.test(username)
          } catch {
            return false
          }
        },
        { message: 'Facebook username must be 5-50 chars, letters/numbers/periods, no consecutive periods' }
      ),
    instagram: z
      .string()
      .optional()
      // normalize to include protocol for url() check
      .transform(v => (v && !/^https?:\/\//i.test(v) ? `https://${v}` : v))
      // 1) Validate URL format with instagram domain (instagram.com)
      .refine(
        v => {
          if (!v) return true
          try {
            const url = new URL(v)
            const h = url.hostname.toLowerCase()
            const isIg = h === 'instagram.com' || h.endsWith('.instagram.com')
            return z.string().url().safeParse(v).success && isIg
          } catch {
            return false
          }
        },
        { message: 'Please provide a valid Instagram profile URL (e.g., https://instagram.com/your_username)' }
      )
      // 2) Must include a single profile path segment with username
      .refine(
        v => {
          if (!v) return true
          try {
            const { pathname } = new URL(v)
            const normalizedPath = pathname.replace(/\/+$/, '')
            const segments = normalizedPath.replace(/^\//, '').split('/')
            return segments.length === 1 && !!segments[0]
          } catch {
            return false
          }
        },
        { message: 'Include your profile username in the path (e.g., https://instagram.com/your.username)' }
      )
      // 3) Username must match Instagram rules: letters/numbers/underscore/period; no consecutive periods; no period at start/end
      .refine(
        v => {
          if (!v) return true
          try {
            const { pathname } = new URL(v)
            const username = pathname.replace(/\/+$/, '').replace(/^\//, '')
            return /^(?!.*\.{2})[A-Za-z0-9_](?:[A-Za-z0-9._]{0,28}[A-Za-z0-9_])?$/.test(username)
          } catch {
            return false
          }
        },
        { message: 'Instagram username: 1-30 chars, letters/numbers/_/., no consecutive periods, no leading/trailing period' }
      ),
    twitter: z
      .string()
      .optional()
      // normalize to include protocol for url() check
      .transform(v => (v && !/^https?:\/\//i.test(v) ? `https://${v}` : v))
      // 1) Validate URL format with twitter domains (twitter.com or x.com)
      .refine(
        v => {
          if (!v) return true
          try {
            const url = new URL(v)
            const h = url.hostname.toLowerCase()
            const isTw = h === 'twitter.com' || h.endsWith('.twitter.com') || h === 'x.com' || h.endsWith('.x.com')
            return z.string().url().safeParse(v).success && isTw
          } catch {
            return false
          }
        },
        { message: 'Please provide a valid Twitter/X profile URL (e.g., https://x.com/your_username)' }
      )
      // 2) Must include a single profile path segment with username
      .refine(
        v => {
          if (!v) return true
          try {
            const { pathname } = new URL(v)
            const normalizedPath = pathname.replace(/\/+$/, '')
            const segments = normalizedPath.replace(/^\//, '').split('/')
            return segments.length === 1 && !!segments[0]
          } catch {
            return false
          }
        },
        { message: 'Include your profile username in the path (e.g., https://twitter.com/your_username)' }
      )
      // 3) Username must be a non number
      .refine(
        v => {
          if (!v) return true
          try {
            const { pathname } = new URL(v)
            const username = pathname.replace(/\/+$/, '').replace(/^\//, '')
            return isNaN(Number(username))
          } catch {
            return false
          }
        },
        { message: 'Twitter username cannot be only numbers' }
      )
      // 4) Username must match Twitter rules: ^[A-Za-z0-9_]{5,15}$
      .refine(
        v => {
          if (!v) return true
          try {
            const { pathname } = new URL(v)
            const username = pathname.replace(/\/+$/, '').replace(/^\//, '')
            return /^[A-Za-z0-9_]{5,15}$/.test(username)
          } catch {
            return false
          }
        },
        { message: 'Twitter username must be 5-15 chars: letters, numbers, underscores only' }
      ),

    portfolio: z
      .string()
      .optional()
      // normalize to include protocol for url() check
      .transform(v => (v && !/^https?:\/\//i.test(v) ? `https://${v}` : v))
      // Validate URL format
      .refine(
        v => {
          if (!v) return true
          return /^(https?:\/\/)?(www\.)?([A-Za-z0-9-]+\.)+[A-Za-z]{2,63}(:\d{1,5})?(\/[^\s]*)?$/.test(v)
        },
        { message: 'Please provide a valid professional website URL (e.g., https://example.com)' }
      ),
    //     value => {
    //       if (!value) return true // Allow empty values

    //       try {
    //         // Use built-in URL constructor for robust validation
    //         const url = new URL(value.startsWith('http') ? value : `https://${value}`)

    //         // Check protocol (only http/https for professional websites)
    //         if (!['http:', 'https:'].includes(url.protocol)) {
    //           return false
    //         }

    //         // Check hostname requirements
    //         const hostname = url.hostname.toLowerCase()

    //         // Must have valid domain structure
    //         const domainRegex = /^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)*\.[a-z]{2,}$/i
    //         if (!domainRegex.test(hostname)) {
    //           return false
    //         }

    //         // Reject localhost, IP addresses, and common development domains
    //         const invalidPatterns = [
    //           /^localhost$/i,
    //           /^127\./,
    //           /^192\.168\./,
    //           /^10\./,
    //           /^172\.(1[6-9]|2\d|3[01])\./,
    //           /\.local$/i,
    //           /\.test$/i,
    //           /\.example$/i,
    //           /\.invalid$/i,
    //           /^\d+\.\d+\.\d+\.\d+$/ // IP addresses
    //         ]

    //         if (invalidPatterns.some(pattern => pattern.test(hostname))) {
    //           return false
    //         }

    //         // Ensure it has a proper TLD (not just numbers)
    //         const tld = hostname.split('.').pop()
    //         if (!tld || /^\d+$/.test(tld)) {
    //           return false
    //         }

    //         // Check for minimum domain length
    //         if (hostname.length < 4) {
    //           // e.g., "a.co" minimum
    //           return false
    //         }

    //         // Optional: Check path doesn't contain suspicious patterns
    //         const path = url.pathname
    //         const suspiciousPatterns = [
    //           /\.\./, // Directory traversal
    //           /[<>]/, // HTML/script tags
    //           /javascript:/i,
    //           /vbscript:/i
    //         ]

    //         if (suspiciousPatterns.some(pattern => pattern.test(path))) {
    //           return false
    //         }

    //         return true
    //       } catch (error) {
    //         return false // Invalid URL format
    //       }
    //     },
    //     {
    //       message: 'Please provide a valid professional website URL (e.g., https://example.com)'
    //     }
    //   ),
    /* ----- individual-only fields ----- */
    documentType: z.string().optional(),
    name: z.string().optional(),
    dateOfBirth: z.string().optional(),
    gender: z.enum(['male', 'female', 'others']).optional(),
    documentationNumber: z.string().optional(),
    panVatNumber: z.string().optional(),
    issuedDate: z.string().optional(),
    issuedBy: z.string().optional(),
    frontImage: imageFieldSchema,
    backImage: imageFieldSchema,
    selfieImage: imageFieldSchema,
    panVatCertificate: imageFieldSchema,

    /* ----- business-only fields ----- */
    businessName: z.string().optional(),
    companyRegistrationNumber: z.string().optional(),
    businessPanVatNumber: z.string().optional(),
    businessType: z.string().optional(),
    authorizedPersonName: z.string().optional(),
    authorizedPersonIdType: z.string().optional(),
    companyRegCertificate: imageFieldSchema,
    businessPanVatCertificate: imageFieldSchema,
    representativeIdFront: imageFieldSchema,
    representativeIdBack: imageFieldSchema,
    companyBoardMinute: imageFieldSchema
  })

  /* ----------  conditional refinements  ---------- */
  .superRefine((data, ctx) => {
    const isIndividual = data.verificationType === 'individual'

    /* address validation */
    if (!data.sameAsTemp) {
      if (!data.permProvinceId) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Please select your Province',
          path: ['permProvinceId']
        })
      }
      if (!data.permDistrictId) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Please select your District',
          path: ['permDistrictId']
        })
      }
      if (!data.permMunicipalityId) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Please select your Municipality',
          path: ['permMunicipalityId']
        })
      }

      // ---------------- permWardNo ----------------
      const permWardNo = data.permWardNo?.trim()
      if (!permWardNo) {
        ctx.addIssue({
          code: 'custom',
          path: ['permWardNo'],
          message: 'Please enter Ward No.'
        })
      } else if (permWardNo.length > 6) {
        ctx.addIssue({
          code: 'custom',
          path: ['permWardNo'],
          message: 'Ward number must be less than or equal 5 characters'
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
        if (permHouseNo.length > 11) {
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
        } else if (permNearbyLandmark.length > 21) {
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

    /* individual rules */
    if (isIndividual) {
      const requiredIndFields: Record<string, { value: any; msg: string }> = {
        documentType: { value: data.documentType, msg: 'Document type is required' },
        dateOfBirth: { value: data.dateOfBirth, msg: 'Date of birth is required' },
        gender: { value: data.gender, msg: 'Gender is required' },
        issuedDate: { value: data.issuedDate, msg: 'Issued date is required' },
        issuedBy: { value: data.issuedBy, msg: 'Issued by is required' }
      }

      Object.entries(requiredIndFields).forEach(([key, { value, msg }]) => {
        if (!value) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: msg,
            path: [key]
          })
        }
      })

      // name==>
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
      // Date of birth ==>
      if (data.dateOfBirth) {
        const dob = new Date(data.dateOfBirth)
        const today = new Date()
        const minAllowedDate = new Date(today.getFullYear() - 16, today.getMonth(), today.getDate())

        if (dob > minAllowedDate) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ['dateOfBirth'],
            message: 'You must be at least 16 years old'
          })
        }
      }
      // documentationNumber=>
      const documentationNumber = data?.documentationNumber
      if (!documentationNumber) {
        ctx.addIssue({
          code: 'custom',
          path: ['documentationNumber'],
          message: 'Documentation Number is required'
        })
      }
      if (documentationNumber) {
        // Check if value contains only English digits with '-' or only Nepali digits with '-'
        const englishWithDash = /^[0-9\-]+$/.test(documentationNumber) && !/--+/.test(documentationNumber)
        const nepaliWithDash = /^[\u0966-\u096F\-]+$/.test(documentationNumber) && !/--+/.test(documentationNumber)

        // Check if value contains only English digits with '/' or only Nepali digits with '/'
        const englishWithSlash = /^[0-9\/]+$/.test(documentationNumber) && !/\/\/+/.test(documentationNumber)
        const nepaliWithSlash = /^[\u0966-\u096F\/]+$/.test(documentationNumber) && !/\/\/+/.test(documentationNumber)

        // Check if value contains only English digits or only Nepali digits (no separators)
        const englishOnly = /^[0-9]+$/.test(documentationNumber)
        const nepaliOnly = /^[\u0966-\u096F]+$/.test(documentationNumber)

        if (!(englishWithDash || nepaliWithDash || englishWithSlash || nepaliWithSlash || englishOnly || nepaliOnly)) {
          ctx.addIssue({
            code: 'custom',
            path: ['documentationNumber'],
            message: 'Documentation number must only contain digits and either - or /'
          })
        } else {
          // Count only digits (excluding - and /)
          const digitCount = documentationNumber.replace(/[^0-9\u0966-\u096F]/g, '').length
          if (digitCount < 5) {
            ctx.addIssue({
              code: 'custom',
              path: ['documentationNumber'],
              message: 'Documentation number must be more than 5 digits'
            })
          } else if (digitCount > 20) {
            ctx.addIssue({
              code: 'custom',
              path: ['documentationNumber'],
              message: 'Documentation number must be less than 20 digits'
            })
          }
        }
      }
      // pan vat number==>
      const panVatNumber = data?.panVatNumber

      if (panVatNumber) {
        if (!/^[0-9]+$/.test(panVatNumber)) {
          ctx.addIssue({
            code: 'custom',
            path: ['panVatNumber'],
            message: 'PAN/VAT number must only contain digits'
          })
        } else if (panVatNumber.length < 9) {
          ctx.addIssue({
            code: 'custom',
            path: ['panVatNumber'],
            message: 'PAN/VAT number must be 9 digits'
          })
        } else if (panVatNumber.length > 9) {
          ctx.addIssue({
            code: 'custom',
            path: ['panVatNumber'],
            message: 'PAN/VAT number must be 9 digits'
          })
        }
      }

      // issuedBy==>
      const issuedBy = data.issuedBy?.trim()

      if (!issuedBy) {
        ctx.addIssue({
          code: 'custom',
          path: ['issuedBy'],
          message: 'Issued By is required'
        })
      } else if (issuedBy.length < 3) {
        ctx.addIssue({
          code: 'custom',
          path: ['issuedBy'],
          message: 'Issued By must be at least 3 characters'
        })
      } else if (issuedBy.length > 30) {
        ctx.addIssue({
          code: 'custom',
          path: ['issuedBy'],
          message: 'Issued By must be less than or equal to 30 characters'
        })
      } else if (!/^[A-Za-z\u0900-\u0965\u0970-\u097F\s'-]+$/.test(issuedBy)) {
        ctx.addIssue({
          code: 'custom',
          path: ['issuedBy'],
          message: "Issued By can only contain letters, spaces, hyphens (-), and apostrophes (')"
        })
      }

      // Conditionally require panVatCertificate only if panVatNumber is filled
      if (
        data.panVatNumber &&
        (!data.panVatCertificate || (Array.isArray(data.panVatCertificate) && data.panVatCertificate.length === 0))
      ) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'PAN certificate is required when PAN Number is provided',
          path: ['panVatCertificate']
        })
      }

      // Validate required images for individual
      const requiredImages: Record<string, { value: any; msg: string }> = {
        frontImage: { value: data.frontImage, msg: 'Front document image is required' },
        backImage: { value: data.backImage, msg: 'Back document image is required' },
        selfieImage: { value: data.selfieImage, msg: 'Selfie image is required' }
      }

      Object.entries(requiredImages).forEach(([key, { value, msg }]) => {
        if (!value || (Array.isArray(value) && value.length === 0)) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: msg,
            path: [key]
          })
        }
      })
    }

    /* business rules */
    if (!isIndividual) {
      const requiredBizFields: Record<string, { value: any; msg: string }> = {
        businessName: { value: data.businessName, msg: 'Business name is required' },
        companyRegistrationNumber: { value: data.companyRegistrationNumber, msg: 'Company registration number is required' },
        businessPanVatNumber: { value: data.businessPanVatNumber, msg: 'Business PAN/VAT number is required' },
        businessType: { value: data.businessType, msg: 'Please select your business type' },
        authorizedPersonName: { value: data.authorizedPersonName, msg: 'Authorized person name is required' },
        authorizedPersonIdType: { value: data.authorizedPersonIdType, msg: 'Authorized person ID type is required' }
      }

      Object.entries(requiredBizFields).forEach(([key, { value, msg }]) => {
        if (!value) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: msg,
            path: [key]
          })
        }
      })

      // name==>
      const businessName = data.businessName?.trim()
      if (!businessName) {
        ctx.addIssue({
          code: 'custom',
          path: ['businessName'],
          message: 'Business Name is required'
        })
      } else if (businessName.length < 3) {
        ctx.addIssue({
          code: 'custom',
          path: ['businessName'],
          message: 'Business Name must be at least 3 characters'
        })
      } else if (businessName.length > 49) {
        ctx.addIssue({
          code: 'custom',
          path: ['businessName'],
          message: 'Business Name must be less than or equal to 50 characters'
        })
      } else if (!/^[A-Za-z\u0900-\u0965\u0970-\u097F\s'-]+$/.test(businessName)) {
        ctx.addIssue({
          code: 'custom',
          path: ['businessName'],
          message: "Business Name can only contain letters, spaces, hyphens (-), and apostrophes (')"
        })
      }

      // Registration Number==>
      const companyRegistrationNumber = data?.companyRegistrationNumber
      if (!companyRegistrationNumber) {
        ctx.addIssue({
          code: 'custom',
          path: ['companyRegistrationNumber'],
          message: 'Registration Number is required'
        })
      } else if (companyRegistrationNumber) {
        if (!/^[0-9]+$/.test(companyRegistrationNumber)) {
          ctx.addIssue({
            code: 'custom',
            path: ['companyRegistrationNumber'],
            message: 'Registration number must only contain digits'
          })
        } else if (companyRegistrationNumber.length < 5) {
          ctx.addIssue({
            code: 'custom',
            path: ['companyRegistrationNumber'],
            message: 'Registration number must be more than 5 digits'
          })
        } else if (companyRegistrationNumber.length > 16) {
          ctx.addIssue({
            code: 'custom',
            path: ['companyRegistrationNumber'],
            message: 'Registration number must be less than 16 digits'
          })
        }
      }

      // businessPanVatNumber==>
      const businessPanVatNumber = data?.businessPanVatNumber
      if (!businessPanVatNumber) {
        ctx.addIssue({
          code: 'custom',
          path: ['businessPanVatNumber'],
          message: 'PAN/VAT Number is required'
        })
      } else if (businessPanVatNumber) {
        if (!/^[0-9]+$/.test(businessPanVatNumber)) {
          ctx.addIssue({
            code: 'custom',
            path: ['businessPanVatNumber'],
            message: 'PAN/VAT number must only contain digits'
          })
        } else if (businessPanVatNumber.length < 9) {
          ctx.addIssue({
            code: 'custom',
            path: ['businessPanVatNumber'],
            message: 'PAN/VAT number must be 9 digits'
          })
        } else if (businessPanVatNumber.length > 9) {
          ctx.addIssue({
            code: 'custom',
            path: ['businessPanVatNumber'],
            message: 'PAN/VAT number must be 9 digits'
          })
        }
      }

      // authorizedPersonName==>
      const authorizedPersonName = data.authorizedPersonName?.trim()

      if (!authorizedPersonName) {
        ctx.addIssue({
          code: 'custom',
          path: ['authorizedPersonName'],
          message: 'Authorized Person Name By is required'
        })
      } else if (authorizedPersonName.length < 3) {
        ctx.addIssue({
          code: 'custom',
          path: ['authorizedPersonName'],
          message: 'Authorized Person Name By must be at least 3 characters'
        })
      } else if (authorizedPersonName.length > 30) {
        ctx.addIssue({
          code: 'custom',
          path: ['authorizedPersonName'],
          message: 'Authorized Person Name By must be less than or equal to 30 characters'
        })
      } else if (!/^[A-Za-z\u0900-\u0965\u0970-\u097F\s'-]+$/.test(authorizedPersonName)) {
        ctx.addIssue({
          code: 'custom',
          path: ['authorizedPersonName'],
          message: "Authorized Person Name By can only contain letters, spaces, hyphens (-), and apostrophes (')"
        })
      }

      // Validate required images for business
      const requiredBizImages: Record<string, { value: any; msg: string }> = {
        companyRegCertificate: { value: data.companyRegCertificate, msg: 'Company registration certificate is required' },
        businessPanVatCertificate: { value: data.businessPanVatCertificate, msg: 'PAN/VAT certificate is required' },
        representativeIdFront: { value: data.representativeIdFront, msg: 'Representative ID front image is required' },
        representativeIdBack: { value: data.representativeIdBack, msg: 'Representative ID back image is required' },
        companyBoardMinute: { value: data.companyBoardMinute, msg: 'Company board resolution/minute is required' }
      }

      Object.entries(requiredBizImages).forEach(([key, { value, msg }]) => {
        if (!value || (Array.isArray(value) && value.length === 0)) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: msg,
            path: [key]
          })
        }
      })
    }
  })

export type CompleteVerificationFormValues = z.infer<typeof completeVerificationSchema>

export const SettingsSchema = z.object({
  appTitle: z.string().min(1, 'App Title is required'),
  appTagline: z.string().optional(),
  appDescription: z.string().optional(),
  appEmail: z.string().email('Invalid email address'),
  supportMail: z.string().email('Invalid support email'),
  appPhone: z.string().min(10, 'Phone number is too short'),
  appAddress: z.string().optional(),

  // Social URLs
  instagramUrl: z.string().url().or(z.literal('')),
  linkedinUrl: z.string().url().or(z.literal('')),
  facebookUrl: z.string().url().or(z.literal('')),
  twitterUrl: z.string().url().or(z.literal('')),

  appInReview: z.boolean(),
  iosDownloadUrl: z.string().url().or(z.literal('')),
  androidDownloadUrl: z.string().url().or(z.literal('')),

  // Policies
  termsAndConditions: z.string().optional(),
  privacyPolicy: z.string().optional(),
  aboutUs: z.string().optional(),
  refundPolicy: z.string().optional(),
  termsAndConditionsUrl: z.string().url().or(z.literal('')),
  privacyPolicyUrl: z.string().url().or(z.literal('')),
  aboutUsUrl: z.string().url().or(z.literal('')),
  refundPolicyUrl: z.string().url().or(z.literal('')),

  // Firebase & Versions
  androidFirebaseTopic: z.string().optional(),
  iosFirebaseTopic: z.string().optional(),
  android_version_code: z.string().optional(),
  android_update_text: z.string().optional(),
  android_update_button_text: z.string().optional(),
  android_update_url: z.string().url().or(z.literal('')),
  android_force_update: z.string().optional(),

  ios_version_code: z.string().optional(),
  ios_update_text: z.string().optional(),
  ios_update_button_text: z.string().optional(),
  ios_update_url: z.string().url().or(z.literal('')),
  ios_force_update: z.string().optional(),

  // Financials & Fees
  govtVat: z.coerce.number().min(0),
  platformFeeForTopSeller: z.coerce.number().min(0),
  boostMinAmount: z.coerce.number().min(0),
  amountMin: z.coerce.number().min(0),
  amountMax: z.coerce.number().min(0),
  minWithdrawAmount: z.coerce.number().min(0),
  maxWithdrawAmount: z.coerce.number().min(0),

  versionControl: z.string().optional(),
  maintenanceMode: z.boolean(),
  bidUnit: z.string().optional(),
  minBidAmount: z.string().optional(),
  maxBidAmount: z.string().optional(),
  bidDuration: z.string().optional(),
  bidDurationType: z.string().optional(),
  allowedCountries: z.array(z.string()),
  inAppPurchaseEnabled: z.boolean(),

  // Nested Objects
  address: z.object({
    postal: z.string().nullable(),
    addressLine1: z.string().optional(),
    addressLine2: z.string().optional(),
    city: z.string().optional(),
    country: z.string().optional()
  }),

  topSellerCondition: z.object({
    days: z.coerce.number(),
    earnedAmount: z.coerce.number(),
    totalProjectComplete: z.coerce.number(),
    reviewThreshold: z.coerce.number()
  }),

  google_map_api_key_web: z.string().optional(),
  google_map_api_key_app: z.string().optional(),

  // Special formatting for comma separated versions (12,15,16.5)
  android_force_update_versions: z.string().regex(/^(\d+(\.\d+)?(,\s*\d+(\.\d+)?)*)?$/, 'Invalid format. Use: 12, 15, 16.5'),
  ios_force_update_versions: z.string().regex(/^(\d+(\.\d+)?(,\s*\d+(\.\d+)?)*)?$/, 'Invalid format. Use: 12, 15, 16.5')
})
export type SettingsValues = z.infer<typeof SettingsSchema>
