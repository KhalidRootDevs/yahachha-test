'use client'

import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { formatCurrency, round } from '@/lib/utils'
import { format } from 'date-fns'
import { AlertCircle, Calendar, CalendarIcon, Landmark, MapPin, Milestone } from 'lucide-react'
import { useState } from 'react'

interface Props {
  contactDetails: any
  agreedVatInvoice?: boolean
  setAgreedVatInvoice?: any
}

export default function ContractDetails({ contactDetails, agreedVatInvoice, setAgreedVatInvoice }: Props) {
  const { paymentType, amount, milestones } = contactDetails || {}
  const [showFullDescription, setShowFullDescription] = useState(false)
  const cashPayment = contactDetails?.bill?.payWithCash || false

  return (
    <>
      <Card className="w-full overflow-hidden border bg-white shadow-sm">
        <CardHeader className="bg-gray-50 pb-4">
          <div className="flex flex-col gap-1">
            <Badge variant="outline" className="text-primary w-fit bg-gray-100">
              {paymentType === 'hourly'
                ? 'Hourly Contract'
                : paymentType === 'projectBased'
                  ? 'Fixed Price Project'
                  : 'Milestone-based Project'}
            </Badge>
            <CardTitle className="mt-2 text-2xl font-bold text-gray-800">{contactDetails?.project?.title || 'Project Title'}</CardTitle>

            {/* status and location */}
            <div className="flex flex-wrap gap-4 py-2">
              {/* Status */}
              <div className="flex items-center gap-2">
                <p className="font-medium text-gray-700">Status : </p>
                {/* <BadgeCheck
                  className={`h-5 w-5 ${
                    contactDetails?.status === 'completed'
                      ? 'text-green-600'
                      : contactDetails?.status === 'pending'
                        ? 'text-yellow-500'
                        : 'text-gray-400'
                  }`}
                /> */}
                <span
                  className={`text-sm font-medium capitalize ${
                    contactDetails?.status === 'completed'
                      ? 'text-green-700'
                      : contactDetails?.status === 'pending'
                        ? 'text-yellow-700'
                        : 'text-gray-600'
                  }`}
                >
                  {contactDetails?.status || 'No status'}
                </span>
              </div>

              {/* Location */}
              {contactDetails?.project?.city && (
                <div className="flex items-center gap-2">
                  <MapPin className="h-5 w-5 text-blue-500" />
                  <span className="text-sm text-gray-700">
                    {contactDetails?.project?.city}, {contactDetails?.project?.country}
                  </span>
                </div>
              )}
            </div>
            <div className="mt-1">
              <p className="mb-4 whitespace-pre-line text-gray-600">
                {contactDetails?.project?.description?.length > 300 && !showFullDescription
                  ? `${contactDetails.project.description.slice(0, 300)}...`
                  : contactDetails?.project?.description || 'No description provided'}
              </p>
              {contactDetails?.project?.description?.length > 300 && (
                <button
                  onClick={() => setShowFullDescription(!showFullDescription)}
                  className="flex items-center gap-1 text-sm font-medium text-blue-500 underline"
                >
                  {showFullDescription ? 'Show Less' : 'View Details'}
                </button>
              )}
            </div>

            {/* vat invoice agreement=> */}
            {contactDetails?.vatRequired && !cashPayment && (
              <div className="mt-4 space-y-4">
                {/* Label */}
                <Label className="text-base font-medium">The buyer has requested a VAT invoice.</Label>

                {/* Warning */}
                <Alert variant="destructive" className="mt-2 w-fit border-red-500">
                  <AlertCircle className="h-5 w-5" />
                  <AlertTitle>Important Requirement</AlertTitle>
                  <AlertDescription>You must provide a valid VAT invoice in order to receive the payment.</AlertDescription>
                </Alert>
              </div>
            )}
          </div>
        </CardHeader>

        <CardContent className="p-0">
          {/* Proposed Terms Section */}
          <div className="p-6">
            <div className="mb-4 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
              <h2 className="text-xl font-semibold text-gray-800">Your Proposed Terms</h2>
              <div className="rounded-full bg-gray-100 px-4 py-1.5 text-sm font-medium text-gray-700">
                Client Budget: NPR {amount ? amount : 0}
              </div>
            </div>

            <Separator className="my-4" />

            {/* Payment Details */}
            {paymentType === 'hourly' && (
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <h3 className="text-lg font-medium text-gray-800">Hourly Rate</h3>
                </div>

                <div className="flex flex-col justify-between gap-4 rounded-lg bg-gray-50 p-4 sm:flex-row sm:items-center">
                  <p className="text-base text-gray-600">Total rate client will see on your proposal</p>
                  <div className="flex items-center gap-2">
                    <div className="flex w-full items-center rounded-md border bg-white px-4 py-2 shadow-sm sm:w-64">
                      <span className="mr-2 text-gray-500">NPR</span>
                      <span className="flex-1 text-right font-medium">{amount || 0}</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {paymentType === 'projectBased' && (
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <Calendar className="h-5 w-5 text-gray-500" />
                  <h3 className="text-lg font-medium text-gray-800">Project Deadline</h3>
                </div>

                <div className="flex flex-col justify-between gap-4 rounded-lg bg-gray-50 p-4 sm:flex-row sm:items-center">
                  <p className="text-base text-gray-600">Deadline for submitting the project</p>
                  <div className="flex items-center gap-2">
                    <div className="flex w-full items-center rounded-md border bg-white px-4 py-2 shadow-sm sm:w-64">
                      <span className="flex-1 text-right font-medium">
                        {contactDetails?.deadline ? format(new Date(contactDetails?.deadline.replace('Z', '')), 'PPP') : 'N/A'}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Landmark className="h-5 w-5 text-gray-500" />
                  <h3 className="text-lg font-medium text-gray-800">Project Rate</h3>
                </div>

                <div className="flex flex-col justify-between gap-4 rounded-lg bg-gray-50 p-4 sm:flex-row sm:items-center">
                  <p className="text-base text-gray-600">Total amount the client will pay for this project</p>
                  <div className="flex items-center gap-2">
                    <div className="flex w-full items-center rounded-md border bg-white px-4 py-2 shadow-sm sm:w-64">
                      <span className="mr-2 text-gray-500">NPR</span>
                      <span className="flex-1 text-right font-medium">{formatCurrency(amount)}</span>
                    </div>
                  </div>
                </div>

                {/* total service fee*/}
                <div className="flex flex-col justify-between gap-4 rounded-lg bg-gray-50 p-4 sm:flex-row sm:items-center">
                  <p className="text-base text-gray-600">
                    Service fee <span className="font-medium">{round(contactDetails?.platformFee)}%</span> deducted from the client payment
                  </p>
                  <div className="flex items-center gap-2">
                    <div className="flex w-full items-center rounded-md border bg-white px-4 py-2 shadow-sm sm:w-64">
                      <span className="mr-2 text-gray-500">NPR</span>
                      <span className="flex-1 text-right font-medium">
                        - {formatCurrency((Number(amount) * round(contactDetails?.platformFee)) / 100)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* with service fee price */}
                <div className="flex flex-col justify-between gap-4 rounded-lg bg-gray-50 p-4 sm:flex-row sm:items-center">
                  <p className="text-base text-gray-600">
                    {' '}
                    Amount you will receive after the <span className="font-medium">{round(contactDetails?.platformFee)}%</span> service fee
                  </p>
                  <div className="flex items-center gap-2">
                    <div className="flex w-full items-center rounded-md border bg-white px-4 py-2 shadow-sm sm:w-64">
                      <span className="mr-2 text-gray-500">NPR</span>
                      <span className="flex-1 text-right font-medium">
                        {formatCurrency(Number(amount) - (Number(amount) * round(contactDetails?.platformFee)) / 100)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Milestones Section */}
            {paymentType === 'milestoneBased' && (milestones ?? []).length > 0 && (
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <Milestone className="h-5 w-5 text-gray-500" />
                  <h3 className="text-lg font-medium text-gray-800">Milestones</h3>
                </div>

                <div className="space-y-3">
                  {(milestones ?? []).map((milestone: any) => {
                    return (
                      <Card key={milestone.id} className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
                        <CardContent className="space-y-6 p-6">
                          {/* Top Section: Milestone Info */}
                          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                            {/* Title & Number */}
                            <div>
                              <p className="text-sm font-medium text-gray-500">Milestone {milestone.number}</p>
                              <p className="text-base font-semibold text-gray-800">{milestone.title}</p>
                            </div>

                            {/* Date */}
                            <div className="flex items-center justify-center text-gray-700">
                              <CalendarIcon className="mr-2 h-4 w-4 text-gray-500" />
                              <span className="text-sm">
                                {milestone.date ? format(new Date(milestone.date.replace('Z', '')), 'PP') : 'No date set'}
                              </span>
                            </div>

                            {/* Amount */}
                            <div className="flex items-center justify-between pr-4 md:justify-end">
                              <p className="text-sm font-medium text-gray-700">{formatCurrency(milestone.amount)}</p>
                            </div>
                          </div>

                          <hr className="border-gray-200" />

                          {/* Service Fee */}
                          <div className="flex flex-col gap-4 rounded-lg bg-gray-50 p-2 sm:flex-row sm:items-center sm:justify-between">
                            <p className="text-sm text-gray-600">
                              Service fee <span className="font-medium">{round(contactDetails?.platformFee)}%</span> deducted from the
                              client payment
                            </p>
                            <div className="flex w-full items-center rounded-md border border-gray-200 bg-white px-4 py-2 text-sm shadow-sm sm:w-64">
                              <span className="mr-2 text-sm text-gray-500">NPR</span>
                              <span className="flex-1 text-right font-medium text-gray-800">
                                - {formatCurrency((Number(milestone?.amount) * round(contactDetails?.platformFee)) / 100)}
                              </span>
                            </div>
                          </div>

                          {/* Net Amount */}
                          <div className="flex flex-col gap-4 rounded-lg bg-gray-50 p-2 sm:flex-row sm:items-center sm:justify-between">
                            <p className="text-sm text-gray-600">
                              Amount you will receive after the <span className="font-medium">{round(contactDetails?.platformFee)}%</span>{' '}
                              service fee
                            </p>
                            <div className="flex w-full items-center rounded-md border border-gray-200 bg-white px-4 py-2 text-sm shadow-sm sm:w-64">
                              <span className="mr-2 text-sm text-gray-500">NPR</span>
                              <span className="flex-1 text-right font-medium text-gray-800">
                                {formatCurrency(
                                  Number(milestone?.amount) - (Number(milestone?.amount) * round(contactDetails?.platformFee)) / 100
                                )}
                              </span>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    )
                  })}
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </>
  )
}
