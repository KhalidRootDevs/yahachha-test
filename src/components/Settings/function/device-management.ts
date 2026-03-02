export interface Device {
  id: string
  name: string
  deviceToken: string
  browser: string
  deviceType: 'desktop' | 'mobile' | 'tablet' | 'laptop'
  deviceVendor: string
  finger_print: string
  platform: string
  geolocation: {
    country: string
    city: string
    latitude: number
    longitude: number
  }
  updatedAt: string
  isCurrentDevice: boolean
}

export const getOperatingSystem = (platform: string): string => {
  if (platform.includes('Windows NT 10.0')) return 'Windows 10/11'
  if (platform.includes('Windows NT')) return 'Windows'
  if (platform.includes('Mac OS X')) return 'macOS'
  if (platform.includes('Linux')) return 'Linux'
  if (platform.includes('Android')) return 'Android'
  if (platform.includes('iPhone') || platform.includes('iPad')) return 'iOS'
  return 'Unknown OS'
}

export const getRelativeTime = (dateString: string): string => {
  const date = new Date(dateString)
  const now = new Date()
  const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000)

  if (diffInSeconds < 60) return 'Just now'
  if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)} minutes ago`
  if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)} hours ago`
  if (diffInSeconds < 2592000) return `${Math.floor(diffInSeconds / 86400)} days ago`
  return date.toLocaleDateString()
}

export const formatLocation = (geolocation: Device['geolocation']): string => {
  if (geolocation.city && geolocation.city !== geolocation.country) {
    return `${geolocation.city}, ${geolocation.country}`
  }
  return geolocation.country
}
