'use client'

import { cn } from '@/lib/utils'
import { ArrowLeft } from 'lucide-react'
import { useRouter } from 'next/navigation'

const BackButton = ({ className }: { className?: string }) => {
  const router = useRouter()

  return (
    <button
      type="button"
      onClick={() => router.back()}
      className={cn(
        'bg-primary/70 text-primary-foreground hover:bg-primary/80 absolute top-5 left-4 z-50 rounded-md p-2 transition-all duration-300 hover:text-white sm:top-10 md:left-10 lg:top-8',
        className
      )}
      aria-label="Go back"
    >
      <ArrowLeft size={20} />
    </button>
  )
}

export default BackButton
