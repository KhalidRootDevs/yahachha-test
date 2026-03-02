'use client'

import { Button } from '@/components/ui/button'
import { ArrowLeft, Home, Search, HelpCircle } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

export default function NotFoundPage() {
  const router = useRouter()

  return (
    <div className="bg-background flex min-h-screen flex-col items-center justify-center px-4 py-12">
      <div className="flex w-full max-w-2xl flex-col items-center text-center">
        <div className="mb-8 flex items-center justify-center">
          <div className="bg-muted rounded-full p-6">
            <HelpCircle className="h-16 w-16 text-white" />
          </div>
        </div>

        <h1 className="text-foreground mb-4 text-6xl font-bold sm:text-7xl">404</h1>

        <h2 className="text-foreground mb-4 text-2xl font-semibold text-balance sm:text-3xl">Page Not Found</h2>

        <p className="text-muted-foreground mb-8 max-w-md text-lg leading-relaxed text-pretty">
          Sorry, we couldn't find the page you're looking for. It might have been moved, deleted, or you entered the wrong URL.
        </p>

        <div className="bg-card mb-8 w-full max-w-md rounded-lg border p-6 shadow-sm">
          <h3 className="text-card-foreground mb-3 flex items-center text-sm font-medium">
            <Search className="mr-2 h-4 w-4" />
            What you can do:
          </h3>
          <ul className="text-muted-foreground space-y-2 text-start text-sm">
            <li>• Go back to the previous page</li>
            <li>• Visit our homepage</li>
          </ul>
        </div>

        <div className="flex w-full max-w-md flex-col gap-3 sm:flex-row sm:gap-4">
          <Button onClick={() => router.back()} variant="outline" size="lg" className="flex-1">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Go Back
          </Button>

          <Button onClick={() => router.replace('/')} variant="default" size="lg" className="flex-1">
            <Home className="mr-2 h-4 w-4" />
            Back to Home
          </Button>
        </div>

        <div className="mt-8 text-center">
          <p className="text-muted-foreground text-sm">
            Still need help?{' '}
            <Link href="/contact-us">
              <button className="text-primary font-medium hover:underline">Contact Support</button>
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
