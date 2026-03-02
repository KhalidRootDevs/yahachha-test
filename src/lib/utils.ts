import { CategoryAndSubCategoryProps, LimitFunctionProps } from '@/types'
import { clsx, type ClassValue } from 'clsx'
import toast from 'react-hot-toast'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function userInitials(name: string) {
  const [firstName, lastName] = name.split(' ')
  return `${firstName?.charAt?.(0).toUpperCase()}${lastName ? lastName?.charAt(0)?.toUpperCase() : ''}`
}

export function truncateString(str: string, maxLength: number) {
  return str.length > maxLength ? `${str.slice(0, maxLength)}...` : str
}

export function getDateDifference(from: Date, to: Date): string {
  from = new Date(from)
  to = new Date(to)
  const diffInMilliseconds = to.getTime() - from.getTime() // Difference in milliseconds
  const diffInMinutes = Math.floor(diffInMilliseconds / 60000) // Convert milliseconds to minutes
  const diffInHours = Math.floor(diffInMinutes / 60) // Convert minutes to hours
  const diffInDays = Math.floor(diffInHours / 24) // Convert hours to days

  if (diffInDays >= 1) {
    return `${diffInDays} day(s)`
  } else if (diffInHours >= 1) {
    return `${diffInHours} hour(s)`
  } else {
    return `${diffInMinutes} minute(s)`
  }
}

export function checkCharacterLimit(text: string, limit = 255) {
  const textLength = text.length

  if (textLength > limit) {
    return {
      isValid: false,
      message: `Oops! Your text is too long by ${textLength - limit} character(s).`,
      count: textLength - limit
    }
  } else {
    return {
      isValid: true,
      message: `Great! Your text is within the limit. You have ${limit - textLength} character(s) left.`,
      count: limit - textLength
    }
  }
}

export const serviceChecker = (item: string) => {
  if (item === 'all') {
    return ['photography', 'videography', 'editing']
  } else if (item === 'both') {
    return ['photography', 'videography']
  } else {
    return [item]
  }
}

export const calculateProfileCompletion = (user: any) => {
  const baseUser = user

  const fields = [
    baseUser?.user?.name,
    // baseUser?.aboutMe, // seller
    baseUser?.user?.address ? true : false,
    baseUser?.user?.emailVerified,
    baseUser?.user?.phoneVerified,
    user?.categories?.length > 0,
    user?.certifications?.length > 0,
    user?.experiences?.length > 0,
    user?._count?.personalProjects > 0,
    user?.verified,
    user?.title,
    user?.cover,
    user?.description
    // user?.socialMediaLinks
  ]

  const completedFields = fields.filter(Boolean).length
  const totalFields = fields.length
  return Math.round((completedFields / totalFields) * 100)
}

export function getDaysDifference(startDate: any, endDate: any) {
  // Convert the date strings to Date objects
  const start: any = new Date(startDate)
  const end: any = new Date(endDate)

  // Calculate the difference in milliseconds
  const diffInMs = end - start

  // Convert milliseconds to days
  const daysDifference = `${Math.floor(diffInMs / (1000 * 60 * 60 * 24))} days`

  return daysDifference
}

export function formatDate(dateString: string): string {
  if (dateString === '') {
    return ''
  }
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
  const date = new Date(dateString)
  const day = date.getDate()
  const month = months[date.getMonth()]
  const year = date.getFullYear()
  return `${day} ${month}, ${year}`
}

export const saveOrGetLimit = ({ method, key, limit = 10, setter }: LimitFunctionProps): any | number => {
  if (!method || !key) return
  if (typeof window !== 'undefined') {
    const limitMap = JSON.parse(localStorage.getItem('limit') || '{}')
    if (method === 'GET') {
      const value = limitMap[key] || 10
      setter && setter(value)
      return value
    }
    limitMap[key] = limit
    localStorage.setItem('limit', JSON.stringify(limitMap))
    setter && setter(limit)
  }
  return
}

// elapsedTime: Calculated as (current time - start time).
// uploadSpeed: Determined by dividing the bytes uploaded by the elapsed time.
// timeRemaining: Estimated as (bytes remaining / upload speed).
// =============

type UploadFileOptions = {
  url: string
  method?: 'POST' | 'PUT' | 'PATCH' // Default to 'POST'
  data: any // Single file or array of files
  fileName: string // Optional file name
  onProgress?: (progress: number, timeLeft?: string) => void // Optional progress callback
}
type fileType = {
  name: string
  file: File
}

function transformDataFormat(data: any) {
  const { file, ...rest } = data
  return rest
}

const date = new Date()
export const currentMonth = String(date.getMonth() + 1).padStart(2, '0') // Ensure 2 digits (e.g., "01", "02", ..., "09")
export const currentYear = date.getFullYear() // Get the current year
export const availableYears = Array.from({ length: currentYear - 2023 + 1 }, (_, i) => 2023 + i).reverse() // Generate years from 2023 to current year + 1

const months = [
  { value: '01', label: 'January' },
  { value: '02', label: 'February' },
  { value: '03', label: 'March' },
  { value: '04', label: 'April' },
  { value: '05', label: 'May' },
  { value: '06', label: 'June' },
  { value: '07', label: 'July' },
  { value: '08', label: 'August' },
  { value: '09', label: 'September' },
  { value: '10', label: 'October' },
  { value: '11', label: 'November' },
  { value: '12', label: 'December' }
]

// Generate months array up to the current month
// export const availableMonths = months.slice(0, Number(currentMonth)) // Generate months array up to the current month

export const availableMonths = (year?: number) => {
  if (year === currentYear) {
    return months.slice(0, Number(currentMonth))
  }
  return months
}

// Helper function to format time in "mm:ss" format
function formatTime(seconds: number): string {
  const minutes = Math.floor(seconds / 60)
  const remainingSeconds = Math.floor(seconds % 60)
  return `${minutes}m ${remainingSeconds}s`
}

export const uploadFileWithProgress = ({
  url,
  method = 'POST',
  data,
  fileName = 'file',
  onProgress
}: UploadFileOptions): Promise<string[]> => {
  return new Promise((resolve, reject) => {
    if (!data) {
      reject(new Error('No data provided.'))
      return
    }

    const formData = new FormData()
    const updatedData = transformDataFormat(data)

    // Handle both single and multiple files
    if (Array.isArray(data.file)) {
      data.file.forEach((f: fileType) => {
        formData.append(f.name, f.file)
      })
    } else {
      formData.append(fileName, data.file)
    }

    // Add additional data as JSON
    if (updatedData && Object.keys(updatedData).length > 0) {
      formData.append('data', JSON.stringify(updatedData))
    }

    const xhr = new XMLHttpRequest()
    const startTime = Date.now()
    let previousLoaded = 0

    // Attach upload progress listener
    xhr.upload.addEventListener('progress', e => {
      if (onProgress) {
        if (e.lengthComputable) {
          const percentComplete = Math.round((e.loaded / e.total) * 100)

          const elapsedTime = (Date.now() - startTime) / 1000 // Time in seconds
          const uploaded = e.loaded
          const total = e.total

          // Calculate upload speed (bytes per second)
          const uploadSpeed = (uploaded - previousLoaded) / elapsedTime // Bytes/sec
          previousLoaded = uploaded

          // Estimate time left (in seconds)
          const timeLeftSeconds = Math.max((total - uploaded) / uploadSpeed, 0)

          // Format time left as "mm:ss"
          const timeLeftFormatted = formatTime(timeLeftSeconds)

          onProgress(percentComplete, timeLeftFormatted) // Call the progress callback
        } else {
          // Handle the case where length is not computable
          console.warn('Length not computable. Progress will be estimated.')
          onProgress(-1) // Pass -1 to indicate indeterminate progress
        }
      }
    })

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        try {
          const response = JSON.parse(xhr.response) // Assuming the response is JSON
          resolve(response)
        } catch {
          resolve([xhr.response]) // Return raw response if not JSON
        }
      } else {
        reject(new Error(`Upload failed with status ${xhr.status}`))
      }
    }

    xhr.onerror = () => {
      reject(new Error('An error occurred during the upload.'))
    }

    // Open and configure the request
    xhr.open(method, `${process.env.NEXT_PUBLIC_SERVER_URL}${url}`)
    xhr.withCredentials = true // Include cookies in the request
    xhr.setRequestHeader('x-api-key', process.env.NEXT_PUBLIC_API_KEY as string)

    // Send the form data
    xhr.send(formData)
  })
}

export function priceTime(text: 'hourly' | 'milestoneBased' | 'projectBased') {
  switch (text) {
    case 'hourly':
      return 'hr'
    case 'milestoneBased':
      return 'milestone'
    case 'projectBased':
      return 'fix'

    default:
      return 'fix'
  }
}

export function formatPrice(amount: number) {
  if (amount < 1000) {
    return amount // Show numbers below 1,000 as-is (e.g., 999)
  }

  if (amount < 1000000) {
    // Thousands (1,000 - 999,999)
    return amount < 10000
      ? `${(amount / 1000).toFixed(1)}k` // 1.2k for 1,200
      : `${(amount / 1000).toFixed(2)}k` // 120k for 120,000
  }

  if (amount < 1000000000) {
    // Millions (1,000,000 - 999,999,999)
    return amount < 10000000
      ? `${(amount / 1000000).toFixed(1)}m` // 1.5m for 1,500,000
      : `${(amount / 1000000).toFixed(2)}m` // 150m for 150,000,000
  }

  // Billions (1,000,000,000+)
  return amount < 10000000000
    ? `${(amount / 1000000000).toFixed(1)}b` // 1.3b for 1,300,000,000
    : `${(amount / 1000000000).toFixed(2)}b` // 13b for 13,000,000,000
}
export const formatPriceWithUs = (value: number): string => {
  return value.toLocaleString('en-US') // or use your desired locale
}

export function formatRelativeTime(dateString: string) {
  const now: any = new Date()
  const past: any = new Date(dateString)
  const diff = now - past

  if (diff <= 0) {
    return 'just now'
  }

  const minutes = Math.floor(diff / (1000 * 60))
  const hours = Math.floor(diff / (1000 * 60 * 60))
  const days = Math.floor(diff / (1000 * 60 * 60 * 24))
  const months = Math.floor(days / 30)
  const years = Math.floor(days / 365)

  if (minutes < 1) {
    return 'just now'
  } else if (minutes < 60) {
    return `${minutes}m ago`
  } else if (hours < 24) {
    return `${hours}h ago`
  } else if (days === 1) {
    return `1 day ago`
  } else if (days < 30) {
    return `${days} days ago`
  } else if (days < 365) {
    const remainingDays = days % 30
    return `${months}mo ${remainingDays}d ago`
  } else {
    const remainingDays = days % 365
    return `${years}y ${remainingDays}d ago`
  }
}

export const round = (value: number | string | undefined | null) => {
  const numericValue = Number(value)
  if (!Number.isFinite(numericValue)) return 0
  return Math.round(numericValue || 0)
}

//Formate Currency//
export const formatCurrency = (value: number | string | undefined | null) => {
  const numericValue = Number(value)
  if (!Number.isFinite(numericValue)) return 'NPR 0'
  return `NPR ${Math.round(numericValue).toLocaleString('en-NP')}`
}

export const formatRangeCurrency = (value1: number | string | undefined | null, value2: number | string | undefined | null) => {
  const n1 = Number(value1)
  const n2 = Number(value2)
  const v1 = Number.isFinite(n1) ? Math.round(n1).toLocaleString('en-NP') : '0'
  const v2 = Number.isFinite(n2) ? Math.round(n2).toLocaleString('en-NP') : '0'
  return `NPR ${v1} - ${v2}`
}

export const youtubeIdGet = (url: string) => {
  if (url.includes('youtube.com')) {
    const splited = url.split('v=')
    const splitedAgain = splited[1]?.split('&')
    const videoId = splitedAgain ? splitedAgain[0] : ''
    return `https://www.youtube.com/embed/${videoId}`
  } else if (url.includes('youtu.be')) {
    const videoId = url.split('/').pop()
    return `https://www.youtube.com/embed/${videoId}`
  } else {
    return url // Return the original URL if it's not a YouTube link
  }
}

// sorting the status base show data function
export function sortByStatus(arr: any[] = []): any[] {
  const order: Record<string, number> = {
    // ended: 0,
    active: 1,
    pending: 2
  }

  return [...arr].sort((a, b) => {
    const statusA = order[a?.status] ?? Number.MAX_SAFE_INTEGER
    const statusB = order[b?.status] ?? Number.MAX_SAFE_INTEGER
    return statusA - statusB
  })
}

// Encode a string using Base64
export function encodeBase64(data: any) {
  try {
    // Convert the string to a UTF-8 encoding and then Base64 encode it
    return btoa(unescape(encodeURIComponent(JSON.stringify(data))))
  } catch (e) {
    console.error('Encoding failed: ', e)
    return null
  }
}

// ==============Decode a Base64 encoded string===================
export function decodeBase64(encodedData: any) {
  try {
    // First, decode the Base64 encoded string into a raw string
    const decodedString = atob(encodedData)

    // If the decoded string is a valid JSON, parse it. Otherwise, return the decoded string.
    // Only apply JSON.parse if the decoded string is in JSON format
    try {
      return JSON.parse(decodedString) // Try parsing as JSON
    } catch (jsonError) {
      // If it's not valid JSON, just return the plain decoded string
      return decodedString
    }
  } catch (e) {
    console.error('Decoding failed: ', e)
    return null
  }
}

// ===========Example usage: =========
// const originalData = {
//   name: "John Doe",
//   email: "john.doe@example.com"
// };

// Encode object to Base64
// const encodedData = encodeBase64(JSON.stringify(originalData));

// // Decode Base64 to original object
// const decodedData = decodeBase64(encodedData);

// ==============Decode a Base64 encoded end===================

// user location in localstroage get and usr curent location
// export const formatCurrency = (value: number) => {
export const getUserLocationName = (): string | null => {
  try {
    const cachedLocation = localStorage.getItem('userLocation')
    if (cachedLocation) {
      const location = JSON.parse(cachedLocation)
      const locationName = location.locationName
      return locationName
    } else {
      return null
    }
  } catch (e) {
    return null
  }
}

// user location in localstroage get and usr curent location

export function getCategoryAndSubCategoryNames(project: CategoryAndSubCategoryProps) {
  const categoryName = project?.category?.name
  const subCategoryNames = project?.subCategories?.map((sub: { name: string }) => sub.name)

  return {
    category: categoryName || '',
    subCategories: subCategoryNames || []
  }
}

export const showContractAction = ['denied', 'published', 'ongoing', 'completed', 'active', 'ended', 'draft']

export const createImage = (url: string): Promise<HTMLImageElement> =>
  new Promise((resolve, reject) => {
    const image = new Image()
    image.addEventListener('load', () => resolve(image))
    image.addEventListener('error', error => reject(error))
    image.setAttribute('crossOrigin', 'anonymous') // needed to avoid cross-origin issues on CodeSandbox
    image.src = url
  })

export function getRadianAngle(degreeValue: number) {
  return (degreeValue * Math.PI) / 180
}

export function rotateSize(width: number, height: number, rotation: number) {
  const rotRad = getRadianAngle(rotation)

  return {
    width: Math.abs(Math.cos(rotRad) * width) + Math.abs(Math.sin(rotRad) * height),
    height: Math.abs(Math.sin(rotRad) * width) + Math.abs(Math.cos(rotRad) * height)
  }
}

export async function getCroppedImg(
  imageSrc: string,
  pixelCrop: any,
  rotation = 0,
  flip = { horizontal: false, vertical: false }
): Promise<Blob> {
  const image = await createImage(imageSrc)
  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')

  if (!ctx) {
    throw new Error('Canvas context is null')
  }

  const rotRad = getRadianAngle(rotation)

  // calculate bounding box of the rotated image
  const { width: bBoxWidth, height: bBoxHeight } = rotateSize(image.width, image.height, rotation)

  // set canvas size to match the bounding box
  canvas.width = bBoxWidth
  canvas.height = bBoxHeight

  // translate canvas context to a central location to allow rotating and flipping around the center
  ctx.translate(bBoxWidth / 2, bBoxHeight / 2)
  ctx.rotate(rotRad)
  ctx.scale(flip.horizontal ? -1 : 1, flip.vertical ? -1 : 1)
  ctx.translate(-image.width / 2, -image.height / 2)

  // draw rotated image
  ctx.drawImage(image, 0, 0)

  // croppedAreaPixels values are bounding box relative
  // extract the cropped image using these values
  const data = ctx.getImageData(pixelCrop.x, pixelCrop.y, pixelCrop.width, pixelCrop.height)

  // set canvas width to final desired crop size - this will clear existing context
  canvas.width = pixelCrop.width
  canvas.height = pixelCrop.height

  // paste generated rotate image at the top left corner
  ctx.putImageData(data, 0, 0)

  // As a blob
  return new Promise(resolve => {
    canvas.toBlob(blob => {
      if (blob) {
        resolve(blob)
      }
    }, 'image/jpeg')
  })
}

export function redirectByRole(roleName: string, toastShow?: boolean, redirectPath?: string) {
  const roleRoutes: Record<string, string> = {
    admin: '/admin/dashboard',
    seller: '/seller',
    buyer: '/buyer'
  }
  if (toastShow) {
    toast.success('Welcome back! You have successfully logged in.')
  }

  // If redirectPath is provided and valid, use it; otherwise use default role route
  let path = roleRoutes[roleName] || '/'
  if (redirectPath && redirectPath !== '/auth/login' && redirectPath !== '/auth/register') {
    // Validate that the redirect path is appropriate for the user's role
    const isPathValidForRole = validateRedirectPath(redirectPath, roleName)
    if (isPathValidForRole) {
      path = redirectPath
    }
  }

  window.location.href = path // 👈 redirect with full reload
}

function validateRedirectPath(path: string, roleName: string): boolean {
  // Admin can access any path
  if (roleName === 'admin') {
    return path.startsWith('/admin')
  }

  // Seller can only access seller routes and shared routes
  if (roleName === 'seller') {
    return path.startsWith('/seller') || path.startsWith('/chat') || path.startsWith('/subscription') || path.startsWith('/payment')
  }

  // Buyer can only access buyer routes and shared routes
  if (roleName === 'buyer') {
    return path.startsWith('/buyer') || path.startsWith('/chat') || path.startsWith('/subscription') || path.startsWith('/payment')
  }

  return false
}

export const getCropContainerHeight = () => {
  if (typeof window === 'undefined') return 400

  if (window.innerWidth < 640) {
    return 250 // Mobile
  } else if (window.innerWidth < 1024) {
    return 350 // Tablet
  } else {
    return 400 // Desktop
  }
}

export const isDatePast = (date: string | Date) => {
  const endOfDay = new Date(date)
  endOfDay.setHours(23, 59, 59, 999)

  const now = new Date()

  return now > endOfDay
}
