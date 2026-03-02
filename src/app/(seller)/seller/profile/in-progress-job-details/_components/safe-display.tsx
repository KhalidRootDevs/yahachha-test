'use client'

type SafeDisplayProps = {
  value: any
  fallback?: string
  formatter?: (value: any) => string
}

export function SafeDisplay({ value, fallback = 'Not available', formatter }: SafeDisplayProps) {
  if (value === undefined || value === null) {
    return <span>{fallback}</span>
  }

  if (formatter) {
    return <span>{formatter(value)}</span>
  }

  return <span>{value}</span>
}
