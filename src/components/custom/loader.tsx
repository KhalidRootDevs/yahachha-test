import { cn } from '@/lib/utils'
import Image from 'next/image'

export default function LogoLoader({ className = 'min-h-screen' }: { className?: string }) {
  return (
    <div className={cn('flex w-full flex-col items-center justify-center bg-white', className)}>
      {/* Logo with pulse animation */}
      <div className="mb-8 animate-pulse">
        <Image src="/images/logo/logo.webp" alt="YAHA CHHA" width={200} height={80} className="h-auto w-48" priority />
      </div>

      {/* Animated loading dots */}
      <div className="flex space-x-2">
        <div className="h-3 w-3 animate-bounce rounded-full bg-teal-500 [animation-delay:-0.3s]"></div>
        <div className="h-3 w-3 animate-bounce rounded-full bg-teal-600 [animation-delay:-0.15s]"></div>
        <div className="h-3 w-3 animate-bounce rounded-full bg-slate-600"></div>
      </div>

      {/* Loading text */}
      {/* <p className="mt-4 text-sm text-slate-600">Loading...</p> */}
    </div>
  )
}
