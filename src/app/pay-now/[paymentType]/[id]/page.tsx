import fetchData from '@/lib/fetch'
import { getCookie } from '@/lib/seterAndGeterCookies'
import { round } from '@/lib/utils'
import { cookies } from 'next/headers'
import PaymentMethod from '../../payment-method/PaymentMethod'
import type { PaymentParams, PaymentSearchParams } from '../../type/payment'

interface PageProps {
  params: Promise<PaymentParams>
  searchParams: Promise<PaymentSearchParams>
}

export default async function PaymentPage({ params, searchParams }: PageProps) {
  const cookieStore = await cookies()
  const getCookieFingerprint = await getCookie('fingerprint')

  const resolvedSearchParams = await searchParams
  const { cp, budget, duration } = resolvedSearchParams
  const { paymentType, id } = await params

  try {
    const settingsResponse: any = await fetchData(`/settings/public`, {
      exHeader: {
        cookie: cookieStore.toString(),
        fingerprint: getCookieFingerprint
      }
    })

    let paymentDataResponse: any | null = null

    if (paymentType !== 'connects') {
      const endpoint = paymentType === 'boost-job' ? 'project' : paymentType
      paymentDataResponse = await fetchData(`/payment-details/${endpoint}/${id}`, {
        exHeader: {
          cookie: cookieStore.toString(),
          fingerprint: getCookieFingerprint
        }
      })

      if (!paymentDataResponse?.data) {
        throw new Error('Payment details not found')
      }
    }
    const connectsPaymentData = {
      total: Number(cp) * Number(id),
      rate: Number(cp),
      connect: Number(id),
      currency: 'NPR',
      platformFees: round(paymentDataResponse?.data?.platformFee),
      govtVat: settingsResponse?.data?.govtVat || 0
    }

    const isValidPayment = cp || paymentDataResponse?.status_code === 200

    if (isValidPayment) {
      const paymentData =
        paymentType === 'connects'
          ? connectsPaymentData
          : {
              ...paymentDataResponse!.data,
              cashPayment: (paymentDataResponse!.data as any)?.project?.category?.cashPayment || false,
              platformFees: round(paymentDataResponse?.data?.platformFee),
              govtVat: settingsResponse?.data?.govtVat || 0,
              ...(budget ? { amount: Number(budget) } : {}),
              ...(duration ? { duration: Number(duration) } : {})
            }
      return (
        <div className="mx-auto mt-5 max-w-7xl rounded-br-md rounded-bl-md bg-white py-10 shadow sm:px-2 md:px-4">
          <PaymentMethod data={paymentData} type={paymentType} />
        </div>
      )
    } else {
      return (
        <div className="py-10 text-center text-red-500">
          Unable to load payment information. Please verify your payment details and try again.
        </div>
      )
    }
  } catch (error) {
    console.error('Payment page error:', error)
    return (
      <div className="flex flex-col items-center justify-center py-16">
        <div className="mb-4 rounded-full bg-red-100 p-4">
          <svg className="h-8 w-8 text-red-500" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" fill="none" />
            <line x1="12" y1="8" x2="12" y2="12" stroke="currentColor" strokeWidth="2" />
            <circle cx="12" cy="16" r="1" fill="currentColor" />
          </svg>
        </div>
        <h2 className="mb-2 text-xl font-semibold text-red-600">Payment Information Unavailable</h2>
        <p className="mb-4 max-w-md text-center text-gray-600">
          We're having trouble loading your payment details. This might be due to a network issue or the payment session may have expired.
        </p>
        <button
          className="rounded bg-red-500 px-6 py-2 font-medium text-white transition-colors hover:bg-red-600"
          onClick={() => window.location.reload()}
        >
          Try Again
        </button>
      </div>
    )
  }
}
