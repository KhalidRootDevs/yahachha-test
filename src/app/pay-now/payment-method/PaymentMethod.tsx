'use client'

import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { round } from '@/lib/utils'
import { useBoostJobMutation, useCreateBoostBillMutation } from '@/store/features/payment-option/khalti/boost/boostApi'
import { useCreateConnectMutation } from '@/store/features/payment-option/khalti/connects/connectsApi'
import { useCreateProjectBillMutation } from '@/store/features/payment-option/khalti/project/projectApi'
import { useCreateSubscriptionBillMutation } from '@/store/features/payment-option/khalti/subscription/subscriptionApi'
import Image from 'next/image'
import { useState } from 'react'
import toast from 'react-hot-toast'
import type { ApiResponse, ContentType, PaymentData, PaymentType, ServiceCharge, TransactionDetails } from '../type/payment'
import TransactionSummary from './TransactionSummary'

interface PaymentMethodProps {
  data: PaymentData
  type: ContentType
}

export default function PaymentMethod({ data, type }: PaymentMethodProps) {
  const [selectedPayment, setSelectedPayment] = useState<PaymentType>('khalti')
  const [createSubscriptionBill, { isLoading: subscriptionLoading }] = useCreateSubscriptionBillMutation()
  const [createProjectBill, { isLoading: projectBillLoading }] = useCreateProjectBillMutation()
  const [createBoostBill, { isLoading: boostBillLoading }] = useCreateBoostBillMutation()
  const [createConnectsBill, { isLoading: connectsBillLoading }] = useCreateConnectMutation()
  const [boostJob, { isLoading: boostJobLoading }] = useBoostJobMutation()
  const isLoading = subscriptionLoading || projectBillLoading || boostBillLoading || connectsBillLoading || boostJobLoading

  const platformFeeRate = round((data as any).platformFees)
  const govtVatRate = Number((data as any).govtVat || 0)

  const calculateServiceCharge = () => {
    const rate = type === 'boost' ? 0 : platformFeeRate

    switch (type) {
      case 'subscription':
        const subscriptionPrice = Number((data as any).salePrice)
        return {
          label: `Govt Vat (${govtVatRate}%)`,
          amount: calculateVAT(subscriptionPrice, govtVatRate)
        }
      case 'contract':
        if (selectedPayment === 'cash_payment') {
          const platformFee = calculateVAT(Number((data as any).amount), rate)
          return {
            label: `Platform Fee (${rate}%)`,
            amount: platformFee < 10 ? 10 : platformFee
          }
        } else {
          return {
            label: `Platform Fee (${rate}%)`,
            amount: calculateVAT(0, rate)
          }
        }

      case 'connects':
        const connectsAmount = Number((data as any).total)
        return {
          label: `Govt Vat (${govtVatRate}%)`,
          amount: calculateVAT(connectsAmount, govtVatRate)
        }
      case 'boost':
      case 'boost-job':
        return {
          label: `Govt Vat (${govtVatRate}%)`,
          amount: calculateVAT(Number((data as any).amount), govtVatRate)
        }
      default:
        return {
          label: `Platform Fee (${rate}%)`,
          amount: calculateVAT(0, rate)
        }
    }
  }

  const serviceCharge = calculateServiceCharge()
  const getAmount = (): number => {
    switch (type) {
      case 'subscription':
        return Number((data as any).salePrice)
      case 'connects':
        return Number((data as any).total)
      case 'boost-job':
        return Number((data as any).amount)
      default:
        return Number((data as any).amount)
    }
  }
  const amount = getAmount()

  const grandTotal = credate(type, amount, serviceCharge, selectedPayment)

  const subtotal = grandTotal
  // const grandTotal = type === "contract" || type === "milestone" ? subtotal + serviceCharge.amount : subtotal
  // grand total get

  const now = new Date()
  const date = now.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  })
  const time = now.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true
  })

  const transactionDetails: TransactionDetails = {
    contentType: type,
    projectTitle:
      type === 'boost-job' ? (data as any).title : (data as any)?.contract?.project?.title || (data as any)?.project?.title || '',
    cashPayment: (data as any).cashPayment || false,
    selectedPayment,
    title: getTransactionTitle(),
    date,
    time,
    milestones: [],
    amount,
    subtotal,
    serviceCharge,
    currency: 'NPR'
  }

  function getTransactionTitle(): string {
    switch (type) {
      case 'contract':
        return (data as any).project?.title || 'Contract Payment'
      case 'subscription':
      case 'milestone':
        return (data as any).title || 'Payment'
      case 'boost':
        return 'Profile Boost'
      case 'connects':
        return 'Purchase Bids'
      case 'boost-job':
        return 'Job Boost'
      default:
        return 'Payment'
    }
  }

  async function handlePaymentRedirect(response: ApiResponse, operation: string) {
    if (response.success && response.paymentUrl) {
      window.location.href = response.paymentUrl
    } else {
      console.error(`${operation} failed:`, response)
      toast.error(`${operation} failed. Please check your details and try again.`)
    }
  }

  const paymentHandlers = {
    subscription: async (id: string) => {
      try {
        const response = await createSubscriptionBill({ subscriptionId: id }).unwrap()
        await handlePaymentRedirect(response, 'Subscription payment')
      } catch (error) {
        console.error('Subscription payment error:', error)
        toast.error('Unable to process subscription payment. Please try again or contact support.')
      }
    },

    project: async (id: string) => {
      try {
        const paymentData = {
          payWithCash: selectedPayment === 'cash_payment'
        }
        const response = await createProjectBill({ type, id, data: paymentData }).unwrap()
        await handlePaymentRedirect(response, 'Project payment')
      } catch (error) {
        console.error('Project payment error:', error)
        toast.error('Payment processing failed. Please verify your information and try again.')
      }
    },

    boost: async (id: string) => {
      try {
        const response = await createBoostBill(id).unwrap()
        await handlePaymentRedirect(response, 'Profile boost payment')
      } catch (error) {
        console.error('Boost payment error:', error)
        toast.error('Unable to process boost payment. Please try again.')
      }
    },

    connects: async () => {
      try {
        const response = await createConnectsBill({
          connects: (data as any)?.connect
        }).unwrap()
        await handlePaymentRedirect(response, 'Bids purchase')
      } catch (error) {
        console.error('Connects payment error:', error)
        toast.error('Unable to purchase bids. Please try again.')
      }
    },

    boostJob: async () => {
      try {
        const response = await boostJob({
          data: { amount: (data as any)?.amount, duration: (data as any)?.duration },
          id: (data as any)?.id
        }).unwrap()
        await handlePaymentRedirect(response, 'Job boost payment')
      } catch (error) {
        console.error('Job boost payment error:', error)
        toast.error('Unable to process job boost. Please try again.')
      }
    }
  }

  const handlePaymentSubmit = async () => {
    if (type !== 'connects' && !(data as any)?.id) {
      toast.error('Payment information is incomplete. Please refresh and try again.')
      return
    }

    if (selectedPayment !== 'khalti' && selectedPayment !== 'cash_payment') {
      toast.error('This payment method is coming soon. Please select Khalti or Cash Payment.')
      return
    }

    const id = (data as any).id

    try {
      switch (type) {
        case 'subscription':
          if (selectedPayment === 'khalti') {
            await paymentHandlers.subscription(id)
          }
          break
        case 'contract':
        case 'milestone':
          if (selectedPayment === 'khalti' || selectedPayment === 'cash_payment') {
            await paymentHandlers.project(id)
          }
          break
        case 'boost':
          if (selectedPayment === 'khalti') {
            await paymentHandlers.boost(id)
          }
          break
        case 'connects':
          if (selectedPayment === 'khalti') {
            await paymentHandlers.connects()
          }
          break
        case 'boost-job':
          if (selectedPayment === 'khalti') {
            await paymentHandlers.boostJob()
          }
          break
        default:
          toast.error('Invalid payment type selected.')
      }
    } catch (error) {
      console.error('Payment submission error:', error)
      toast.error('An unexpected error occurred. Please try again.')
    }
  }

  return (
    <div className="mx-auto max-w-5xl p-2 sm:p-6">
      <div className="mb-6 text-center">
        <h1 className="text-2xl font-semibold text-gray-800">Complete Your Payment</h1>
        <p className="mt-1 text-gray-500">Choose your preferred payment method to proceed with your transaction</p>
      </div>

      <Card className="overflow-hidden border py-0 shadow-sm">
        <CardContent className="p-0">
          <div className="flex flex-col md:flex-row">
            {/* Payment Options */}
            <div className="border-b border-gray-200 p-6 md:w-1/2 md:border-r md:border-b-0">
              <h2 className="mb-6 text-xl font-semibold">Select Payment Method</h2>

              <RadioGroup value={selectedPayment} onValueChange={setSelectedPayment as any} className="space-y-4">
                {(data as any).cashPayment === true && type === 'contract' && (
                  <div className="flex items-center justify-between rounded-md border p-4">
                    <div className="flex items-start gap-3">
                      <RadioGroupItem className="mt-1" value="cash_payment" id="cash_payment" />
                      <div>
                        <Label htmlFor="cash_payment" className="cursor-pointer font-medium">
                          Cash Payment
                        </Label>
                        {selectedPayment === 'cash_payment' && (
                          <>
                            <p className="mb-4 text-gray-600">Pay directly in cash after project completion</p>
                            <ul className="space-y-2">
                              <li className="flex items-start gap-2">
                                <span className="mt-1 text-gray-400">•</span>
                                <span className="text-gray-700">
                                  A {platformFeeRate}% platform fee is required upfront (Minimum NPR 10)
                                </span>
                              </li>
                              <li className="flex items-start gap-2">
                                <span className="mt-1 text-gray-400">•</span>
                                <span className="text-gray-700">Remaining balance paid directly to freelancer in cash</span>
                              </li>
                              <li className="flex items-start gap-2">
                                <span className="mt-1 text-gray-400">•</span>
                                <span className="text-gray-700">No refunds or cancellations available for cash payments</span>
                              </li>
                              <li className="flex items-start gap-2">
                                <span className="mt-1 text-gray-400">•</span>
                                <span className="text-gray-700">
                                  Yaha Chha does not track, enforce, or guarantee completion timelines for cash-based contracts
                                </span>
                              </li>
                            </ul>
                          </>
                        )}
                      </div>
                    </div>
                    <div className="flex h-full gap-2">
                      <div className="relative h-10 w-10">
                        <Image src="/payment-image/cash-payment.jpg" alt="Cash Payment" fill className="object-contain" />
                      </div>
                    </div>
                  </div>
                )}

                <div className="flex items-center justify-between rounded-md border p-4">
                  <div className="flex items-start gap-3">
                    <RadioGroupItem className="mt-1" value="khalti" id="khalti" />
                    <div>
                      <Label htmlFor="khalti" className="cursor-pointer font-medium">
                        Khalti Digital Wallet
                      </Label>
                      <p className="text-sm text-gray-500">Secure online payment using your Khalti wallet</p>
                    </div>
                  </div>
                  <div className="relative h-8 w-12">
                    <Image src="/payment-image/khalti.png" alt="Khalti" fill className="object-contain" />
                  </div>
                </div>
              </RadioGroup>

              <div className="mt-5 hidden items-center justify-center md:flex">
                <Button variant="default" className="w-full sm:w-80" onClick={handlePaymentSubmit} disabled={isLoading}>
                  {isLoading ? 'Processing Payment...' : `Pay ${transactionDetails.currency} ${grandTotal.toFixed(2)}`}
                </Button>
              </div>
            </div>

            {/* Payment Details */}
            <div className="bg-[#EBEFF1] p-6 md:w-1/2">
              <TransactionSummary paymentInformation={transactionDetails} />
            </div>
          </div>

          {/* Mobile button */}
          <div className="mt-5 mb-5 flex items-center justify-center px-5 md:hidden">
            <Button variant="default" className="w-full" onClick={handlePaymentSubmit} disabled={isLoading}>
              {isLoading ? 'Processing Payment...' : `Pay ${transactionDetails.currency} ${grandTotal.toFixed(2)}`}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

function credate(type: ContentType, subtotal: number, serviceCharge: ServiceCharge, PaymentType: PaymentType) {
  let credit

  switch (type) {
    case 'contract':
      if (PaymentType === 'cash_payment') {
        credit = serviceCharge.amount
      } else {
        credit = subtotal + serviceCharge.amount
      }
      break
    case 'milestone':
      credit = subtotal + serviceCharge.amount
      break
    case 'boost-job':
    case 'connects':
    case 'subscription':
    case 'boost':
      credit = subtotal + serviceCharge.amount
      break
    default:
      credit = subtotal
      break
  }

  return credit || 0
}

function calculateVAT(connectsAmount: number, govtVatRate: number): number {
  return connectsAmount * (govtVatRate / 100)
}
