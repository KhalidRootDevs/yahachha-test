'use client'

import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { buyerRoutes, sellerRoutes } from '@/routes/routes'
import { ArrowRight, CheckCircle } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'

export default function PaymentError() {
  const searchParams = useSearchParams()
  const type = searchParams.get('type')
  const contractId = searchParams.get('contractId')

  let url = '/'
  let linkText = 'Go to Dashboard' // default fallback

  if (type === 'milestone' || type === 'contract') {
    if (contractId) {
      url = buyerRoutes.contractDetails(contractId, type)
      linkText = 'Back to Project Details'
    }
  } else if (type === 'boost') {
    url = sellerRoutes.settings('active=boost-profile')
    linkText = 'Retry Boost Profile'
  } else if (type === 'connects') {
    url = sellerRoutes.seller
    linkText = 'Retry connects  Purchase'
  } else if (type === 'subscription') {
    url = sellerRoutes.settings('active=subscriptions-plan')
    linkText = 'Retry Subscription'
  } else if (type === 'boostproject') {
    url = '/buyer/job-post'
    linkText = 'Retry Boosted Job'
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-linear-to-br from-green-50 to-blue-50 p-4">
      <Card className="mx-auto w-full max-w-2xl border-0 shadow-xl">
        <CardContent className="p-8 text-center">
          {/* faild Image */}
          <div className="mb-6 flex justify-center">
            <div className="relative mb-8 flex items-center justify-center">
              <Image
                src={'/payment-image/payment-error.png'}
                alt="error"
                width={300}
                height={200}
                className="z-10 mx-auto object-contain"
              />
              {/* Decorative rings */}
              <div className="absolute inset-0 left-[-32px] z-50 flex items-center justify-center">
                <div className="h-24 w-24 animate-ping rounded-full border-4 border-red-400 opacity-75"></div>
                <div
                  className="absolute h-20 w-20 animate-ping rounded-full border-2 border-red-300 opacity-50"
                  style={{ animationDelay: '150ms' }}
                ></div>
              </div>
            </div>
          </div>

          {/* Payment Details */}
          <div className="mb-8 rounded-lg border border-red-200 bg-red-50 p-4">
            <div className="flex items-center justify-center gap-2 text-red-700">
              <CheckCircle className="h-5 w-5" />
              <span className="ext-red-60 font-medium">Payment Failed</span>
            </div>
            <p className="mt-1 text-sm text-gray-700">
              Unfortunately, your payment could not be processed. Please try again or contact support.
            </p>
          </div>

          {/* Action Button */}
          <div className="space-y-4">
            <Button size="lg" className="w-full px-8 py-3 text-lg md:w-auto">
              <Link href={url} className="flex items-center gap-2">
                {linkText}
                <ArrowRight className="h-5 w-5" />
              </Link>
            </Button>

            <p className="text-sm text-gray-500">
              Need help?{' '}
              <Link href="/support" className="text-blue-600 hover:underline">
                Contact Support
              </Link>
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
