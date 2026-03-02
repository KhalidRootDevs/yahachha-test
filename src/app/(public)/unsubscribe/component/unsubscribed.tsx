'use client'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { AlertCircle, ArrowLeft, Loader2Icon } from 'lucide-react'
import Link from 'next/link'
import { useEffect, useState } from 'react'

export default function UnsubscribedPage({ token }: { token: string }) {
  const [status, setStatus] = useState<'loading' | 'success' | 'error' | 'already-unsubscribed'>('loading')
  const [errorMessage, setErrorMessage] = useState<string>('')

  const unSubscribe = async (token: string) => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_SERVER_URL}/user/unsubscribe?token=${token}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        }
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.message || 'Failed to unsubscribe')
      }

      return await response.json()
    } catch (error) {
      throw error
    }
  }

  useEffect(() => {
    if (token) {
      unSubscribe(token)
        .then(res => {
          setStatus('success')
        })
        .catch((error: any) => {
          setErrorMessage(error?.message || 'Something went wrong. Please try again.')
          setStatus('error')
        })
    } else {
      setErrorMessage('Invalid unsubscribe link. Token is missing.')
      setStatus('error')
    }
  }, [token])

  if (status === 'loading') {
    return (
      <div className="relative flex min-h-[85svh] items-center justify-center overflow-hidden bg-linear-to-b from-white to-slate-50 p-6">
        <div className="pointer-events-none absolute inset-0 -z-10">
          <div className="bg-primary/10 absolute top-[-10%] left-1/2 h-72 w-72 -translate-x-1/2 rounded-full blur-3xl" />
          <div className="absolute right-[10%] bottom-[-10%] h-72 w-72 rounded-full bg-emerald-400/10 blur-3xl" />
        </div>
        <Card className="w-full max-w-md rounded-3xl border border-slate-200/70 bg-white/80 shadow-xl backdrop-blur">
          <CardHeader className="space-y-2 text-center">
            <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100 ring-1 ring-slate-200">
              <Loader2Icon className="h-8 w-8 animate-spin text-slate-500" />
            </div>
            <CardTitle className="text-xl font-semibold text-slate-900">Processing your request</CardTitle>
            <CardDescription className="text-slate-600">Please wait a moment while we complete your unsubscribe.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="mx-auto h-2 w-full max-w-[260px] overflow-hidden rounded-full bg-slate-100">
              <div className="h-full w-1/3 animate-[progress_1.2s_ease-in-out_infinite] rounded-full bg-slate-900/80" />
            </div>
            {/* lightweight keyframes without external CSS */}
            <style jsx>{`
              @keyframes progress {
                0% {
                  transform: translateX(-100%);
                }
                50% {
                  transform: translateX(25%);
                }
                100% {
                  transform: translateX(100%);
                }
              }
            `}</style>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (status === 'error') {
    return (
      <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-linear-to-b from-white to-slate-50 p-6">
        <div className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute top-[10%] left-[8%] h-72 w-72 rounded-full bg-rose-400/10 blur-3xl" />
        </div>
        <div className="w-full max-w-2xl space-y-8">
          <div className="space-y-4 text-center">
            <div className="flex justify-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-50 ring-1 ring-rose-100">
                <AlertCircle className="h-8 w-8 text-rose-500" />
              </div>
            </div>
            <h1 className="text-3xl font-semibold tracking-tight text-slate-900">Oops! Something went wrong</h1>
            <p className="mx-auto max-w-md text-base leading-relaxed text-slate-600">
              We encountered an issue while processing your unsubscribe request.
            </p>
          </div>

          <Card className="rounded-3xl border border-slate-200/70 bg-white/80 shadow-xl backdrop-blur">
            <CardHeader className="text-center">
              <CardTitle className="text-xl font-semibold text-slate-900">Unsubscribe failed</CardTitle>
              {errorMessage ? <CardDescription className="text-base text-rose-600">{errorMessage}</CardDescription> : null}
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50 p-6">
                <h3 className="font-medium text-slate-900">What you can do</h3>
                <ul className="list-disc space-y-2 pl-5 text-sm text-slate-600">
                  <li>Try clicking the unsubscribe link in your email again</li>
                  <li>Check if the link has expired</li>
                  <li>Contact our support team for assistance</li>
                </ul>
                <div className="flex gap-3">
                  <Button variant="outline" className="flex-1" onClick={() => window.location.reload()}>
                    Try again
                  </Button>
                  <Link href="/contact-us" className="flex-1">
                    <Button className="w-full">Contact support</Button>
                  </Link>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="text-center">
            <Link href="/">
              <Button variant="ghost" size="sm" className="text-slate-600 hover:bg-gray-100 hover:text-slate-900">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to home
              </Button>
            </Link>
          </div>
        </div>
      </div>
    )
  } else if (status === 'already-unsubscribed') {
    return (
      <div className="flex min-h-[85svh] items-center justify-center bg-linear-to-br from-slate-50 via-white to-slate-100 p-4">
        <div className="w-full max-w-xl rounded-4xl bg-gray-50 p-12">
          {/* Info Icon */}
          <div className="mb-8 flex justify-center">
            <div className="relative">
              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-blue-100">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-500">
                  <svg className="h-6 w-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                </div>
              </div>
              <div className="absolute -top-1 -right-1 h-6 w-6 animate-pulse rounded-full bg-blue-500"></div>
            </div>
          </div>

          {/* Header Section */}
          <div className="mb-6 text-center">
            <h1 className="mb-4 text-4xl font-bold text-gray-900">Already Unsubscribed</h1>
            <p className="mx-auto max-w-md text-lg leading-relaxed text-gray-600">
              You're already unsubscribed from our emails. No further action is needed.
            </p>
          </div>

          <div className="mb-6 rounded-xl border border-blue-100 bg-blue-50 p-6 text-center">
            <p className="text-lg font-medium text-blue-700">You're always welcome back! 💙</p>
          </div>

          {/* Footer Section */}
          <div className="space-y-6 text-center">
            <p className="text-gray-600">
              Need help? We're here to assist.{' '}
              <Link href="/contact-us" className="font-medium text-blue-600 transition-colors hover:text-blue-700">
                Contact us
              </Link>
            </p>

            <div className="flex justify-center">
              <Link href="/">
                <Button
                  variant="outline"
                  size="lg"
                  className="border-gray-300 px-8 py-3 text-gray-700 transition-all duration-200 hover:border-gray-400 hover:bg-gray-50"
                >
                  <ArrowLeft className="mr-2 h-5 w-5" />
                  Back to Home
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="flex min-h-[85svh] items-center justify-center bg-linear-to-br from-slate-50 via-white to-slate-100 p-4">
      <div className="w-full max-w-xl rounded-4xl bg-gray-50 p-12">
        {/* Success Icon */}
        <div className="mb-8 flex justify-center">
          <div className="relative">
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-green-100">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-green-500">
                <svg className="h-6 w-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
            </div>
            <div className="absolute -top-1 -right-1 h-6 w-6 animate-pulse rounded-full bg-green-500"></div>
          </div>
        </div>

        {/* Header Section */}
        <div className="mb-6 text-center">
          <h1 className="mb-4 text-4xl font-bold text-gray-900">Successfully Unsubscribed!</h1>
          <p className="mx-auto max-w-md text-lg leading-relaxed text-gray-600">
            You won't receive any more emails from us. We respect your decision and appreciate the time you spent with us.
          </p>
        </div>

        <div className="mb-6 rounded-xl border border-blue-100 bg-blue-50 p-6 text-center">
          <p className="text-lg font-medium text-blue-700">You're always welcome back! 💙</p>
        </div>

        {/* Footer Section */}
        <div className="space-y-6 text-center">
          <p className="text-gray-600">
            Have questions? We're here to help.{' '}
            <Link href="/contact-us" className="font-medium text-blue-600 transition-colors hover:text-blue-700">
              Contact us
            </Link>
          </p>

          <div className="flex justify-center">
            <Link href="/">
              <Button
                variant="outline"
                size="lg"
                className="border-gray-300 px-8 py-3 text-gray-700 transition-all duration-200 hover:border-gray-400 hover:bg-gray-50"
              >
                <ArrowLeft className="mr-2 h-5 w-5" />
                Back to Home
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
