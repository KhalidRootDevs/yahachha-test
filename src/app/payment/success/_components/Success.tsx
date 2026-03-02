'use client'

import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { buyerRoutes, sellerRoutes } from '@/routes/routes'
import { ArrowRight, CheckCircle } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'

export default function Success() {
  const searchParams = useSearchParams()
  const type = searchParams.get('type')
  const contractId = searchParams.get('contractId')

  let url = '/'
  let linkText = 'Go to Dashboard'
  let title = 'Payment Successful!'
  let description = 'Your payment has been successfully completed. Thank you for your purchase!'

  // Customize content based on payment type
  if (type === 'milestone' || type === 'contract') {
    if (contractId) {
      url = buyerRoutes.contractDetails(contractId, type)
      linkText = 'View Project Details'
      title = 'Project Payment Complete!'
      description = 'Your project payment has been processed successfully. You can now track the progress of your project.'
    }
  } else if (type === 'boost') {
    url = sellerRoutes.settings('active=boost-profile')
    linkText = 'Manage Boost Profile'
    title = 'Profile Boosted!'
    description = 'Your profile boost is now active. Get ready to receive more visibility and opportunities!'
  } else if (type === 'connects') {
    url = sellerRoutes.seller
    linkText = 'Go to home'
    title = 'Bids  Purchased!'
    description = `Your bid package has been activated. You now have more bids available to submit proposals and win new projects!`
  } else if (type === 'subscription') {
    url = sellerRoutes.settings('active=subscriptions-plan')
    linkText = 'Manage Subscription'
    title = 'Subscription Activated!'
    description = 'Welcome to your new plan! Enjoy all the premium features and benefits.'
  } else if (type === 'boostproject') {
    url = '/buyer/job-post'
    linkText = 'Go to job List'
    title = 'Boosted Job Successfully!'
    description = 'Your job has been successfully boosted. It will now receive more visibility and engagement from potential freelancers.'
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-linear-to-br from-green-50 to-blue-50 p-4">
      <Card className="mx-auto w-full max-w-2xl border-0 shadow-xl">
        <CardContent className="p-8 text-center">
          {/* Success Icon */}
          <div className="mb-6 flex justify-center">
            <div className="relative">
              <div className="flex h-24 w-24 animate-pulse items-center justify-center rounded-full bg-green-100">
                <CheckCircle className="h-12 w-12 text-green-600" />
              </div>
              {/* Decorative rings */}
              <div className="absolute inset-0 h-24 w-24 animate-ping rounded-full border-4 border-green-200 opacity-75"></div>
              <div className="animation-delay-150 absolute inset-2 h-20 w-20 animate-ping rounded-full border-2 border-green-300 opacity-50"></div>
            </div>
          </div>

          {/* Success Image */}
          <div className="mb-8">
            <Image
              src="/payment-image/success.png?height=200&width=300"
              alt="Payment Success"
              width={300}
              height={200}
              className="mx-auto object-contain"
            />
          </div>

          {/* Success Message */}
          <div className="mb-8 space-y-4">
            <h1 className="mb-4 text-3xl font-bold text-gray-900 md:text-4xl">{title}</h1>
            <p className="mx-auto max-w-md text-lg leading-relaxed text-gray-600">{description}</p>
          </div>

          {/* Payment Details */}
          <div className="mb-8 rounded-lg border border-green-200 bg-green-50 p-4">
            <div className="flex items-center justify-center gap-2 text-green-700">
              <CheckCircle className="h-5 w-5" />
              <span className="font-medium">Payment Confirmed</span>
            </div>
            <p className="mt-1 text-sm text-green-600">Transaction completed securely</p>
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
              <Link href="/contact-us" className="text-blue-600 hover:underline">
                Contact Support
              </Link>
            </p>
          </div>

          {/* Additional Info */}
          <div className="mt-8 border-t border-gray-200 pt-6">
            <p className="text-xs text-gray-400">A confirmation email has been sent to your registered email address.</p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
