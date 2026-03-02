'use client'
import { cn } from '@/lib/utils'
import { buildImagePath } from '@/utils/buildImagePath'
import Image from 'next/image'
import { useState } from 'react'

function Avatar({
  src,
  name,
  className,
  fallbackClassName,
  quality
}: {
  src?: string
  name: string
  className?: string
  fallbackClassName?: string
  quality?: number | `${number}` | undefined
}) {
  const [loading, setLoading] = useState<boolean>(true)
  const [error, setError] = useState<boolean>(false)

  const AvatarFallback = () => {
    return (
      <div
        className={cn(
          'bg-muted absolute inset-0 flex h-full w-full items-center justify-center rounded-full text-white',
          fallbackClassName
        )}
      >
        {name ? name?.charAt?.(0).toUpperCase() : ''}
      </div>
    )
  }

  return (
    <div className={cn('relative flex h-10 w-10 shrink-0 overflow-hidden rounded-full', className)}>
      {loading && src && (
        <div className="bg-muted absolute inset-0 z-10 flex items-center justify-center rounded-lg text-white shadow-lg backdrop-blur-[100px]">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="lucide lucide-loader absolute z-20 animate-spin"
          >
            <path d="M12 2v4" />
            <path d="m16.2 7.8 2.9-2.9" />
            <path d="M18 12h4" />
            <path d="m16.2 16.2 2.9 2.9" />
            <path d="M12 18v4" />
            <path d="m4.9 19.1 2.9-2.9" />
            <path d="M2 12h4" />
            <path d="m4.9 4.9 2.9 2.9" />
          </svg>
        </div>
      )}
      {src && !error ? (
        <Image
          src={buildImagePath(src)}
          alt={name}
          className="aspect-square h-full w-full object-cover"
          width={40}
          height={40}
          onLoad={() => setLoading(false)}
          onError={() => {
            setLoading(false)
            setError(true)
          }}
          quality={quality}
        />
      ) : (
        <AvatarFallback />
      )}
    </div>
  )
}

export default Avatar
