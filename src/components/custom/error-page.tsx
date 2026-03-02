'use client'

import { Button } from '@/components/ui/button'
import { useRouter } from 'next/navigation'
import { AlertTriangle, Home, RotateCcw, ArrowLeft } from 'lucide-react'

interface ErrorPageProps {
  message: string
  backPage: string
  backRoute: string
  reset: () => void
}

export default function ErrorPage({ message, backPage, backRoute = '/', reset }: ErrorPageProps) {
  const router = useRouter()

  return (
    <div className="flex h-[calc(100vh-100px)] items-center justify-center bg-white px-4">
      <div className="w-full max-w-md text-center">
        {/* Error Icon */}
        <div className="mb-8">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-red-100">
            <AlertTriangle className="h-10 w-10 text-red-600" />
          </div>
        </div>

        {/* Error Title */}
        <h1 className="mb-4 text-2xl font-bold text-balance text-black">Oops! Something went wrong</h1>

        {/* Error Message */}
        <p className="mb-8 leading-relaxed text-pretty text-gray-600">{message}</p>

        {/* Action Buttons */}
        <div className="space-y-3">
          <Button onClick={reset} className="w-full" size="lg">
            <RotateCcw className="mr-2 h-4 w-4" />
            Try Again
          </Button>

          <div className="flex gap-3">
            <Button onClick={() => router.back()} variant="outline" className="flex-1" size="lg">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Go Back
            </Button>

            <Button onClick={() => router.push(backRoute)} variant="outline" className="flex-1" size="lg">
              <Home className="mr-2 h-4 w-4" />
              {backPage}
            </Button>
          </div>
        </div>

        {/* Support Text */}
        <p className="mt-8 text-sm text-gray-500">If this problem continues, please contact our support team.</p>
      </div>
    </div>
  )
}
