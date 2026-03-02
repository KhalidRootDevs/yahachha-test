'use client'

import DisputeMOdal from '@/app/(buyer)/buyer/job-post/_components/contracts/active/DisputeMOdal'
import { Icons } from '@/components/custom/icons'
import DisputeSection from '@/components/jobAndContract/DisputeSection'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Separator } from '@/components/ui/separator'
import { cn, formatCurrency, getCategoryAndSubCategoryNames } from '@/lib/utils'
import { useUpdateBillMutation } from '@/store/features/bill/billApi'
import { IDispute, TContractData } from '@/types'
import { format } from 'date-fns'
import { Briefcase, Calendar, CheckCircle, MapPin, Users } from 'lucide-react'
import { useState } from 'react'
import toast from 'react-hot-toast'
import ExtendProjectDeadline from './extend-project-deadline'
import JobCategoryCard from './JobCategoryCard'
import { MilestoneSection } from './milestone-section'
import { PaymentTypeDisplay } from './payment-type-display'
import { SafeDisplay } from './safe-display'
import VatInvoiceSection from './vat-invoice-section'

export default function InProgressDetails({ contractData }: { contractData: TContractData }) {
  // Update the formatCurrency function to handle undefined or null values

  const [updateBill, { isLoading }] = useUpdateBillMutation()
  const [showFullDescription, setShowFullDescription] = useState(false)
  const [disputeModal, setDisputeModal] = useState(false)
  const [requestPayment, setRequestPayment] = useState(contractData?.bill?.reqBySeller)
  const [isConfirmOpen, setIsConfirmOpen] = useState(false)
  const cashPayment = contractData?.bill?.payWithCash || false

  const formatDate = (dateString: string | undefined | null) => {
    if (!dateString) return 'N/A'
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  }

  // Update the getPrimaryCategory function to handle undefined values

  const categoryInfo = getCategoryAndSubCategoryNames(contractData.project as any)

  const confirmPaymentRequest = async () => {
    try {
      await updateBill({ id: contractData?.bill?.id, data: { reqBySeller: true } })
        .unwrap()
        .then((res: any) => {
          if (res.id) {
            toast.success('Payment request sent successfully!')
            setRequestPayment(true)
          } else {
            toast.error('Payment request failed. Try again later.')
          }
        })
        .catch(error => {
          console.error('Update bill error:', error)
          toast.error(error?.data?.message || 'Failed to send payment request.')
        })
    } catch (error) {
      console.error('Error changing project status:', error)
      toast.error('Payment request failed. Try again later.')
    } finally {
      setIsConfirmOpen(false)
    }
  }

  const allBillFinish =
    contractData.paymentType === 'milestoneBased'
      ? contractData.milestones?.find((m: any) => {
          if (m.bill?.released === false && m.bill?.apprByBuyer === false) {
            return true
          }
        }) || false
      : contractData.bill?.released == false && contractData.bill?.apprByBuyer == false

  // Get the last milestone where bill is present (latest bill info)
  const currentMilestone: any = contractData?.milestones ? [...contractData.milestones].reverse().find((m: any) => m.bill != null) : null
  // Get the last milestone where bill is admin released or buyer released
  const paymentReleaseCheck = currentMilestone?.bill?.released == false && currentMilestone?.bill?.apprByBuyer === false
  const checkDispute =
    contractData?.paymentType === 'milestoneBased'
      ? contractData?.milestones?.find(m => {
          if (m.bill?.released === false && m.bill?.apprByBuyer === false) {
            return true
          }
        }) || false
      : contractData?.bill?.released == false && contractData?.bill?.apprByBuyer == false
  const hasDispute =
    (Array.isArray(contractData?.dispute) && contractData?.dispute.filter(d => ['open', 'pending'].includes(d.status))) || []
  const checkDisputeWithBuyer = [...(contractData?.dispute || [])].reverse().find(d => d.status === 'resolved')
  const isProjectActive = contractData?.status === 'active'
  const isDeadlineMissed = contractData?.status === 'deadline_exceeded'
  const isPaymentReleased = contractData?.bill && !contractData?.bill?.apprByBuyer
  const isProjectOngoing = isProjectActive || isDeadlineMissed
  const isCashPayment = contractData.bill?.payWithCash
  const isExtendRequestPending = contractData?.deadlineExtendRequests?.some(req => req.status === 'pending')
  const isExtendRequestDeclined = contractData?.deadlineExtendRequests?.[0]?.status === 'declined'
  const isExtendRequestPendingWhenDeadlineMissed = isExtendRequestPending && isDeadlineMissed
  const isExtendRequestDeclinedWhenDeadlineMissed = isExtendRequestDeclined && isDeadlineMissed

  return (
    <div className="min-h-screen">
      <main className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          {/* Left Column - Job Details */}
          <div className="space-y-8 lg:col-span-2">
            <section className="rounded-lg bg-white p-6 shadow-sm">
              <h2 className="mb-4 text-lg font-medium">Job Details</h2>
              <h1 className="mb-4 text-2xl font-bold">
                <SafeDisplay value={contractData?.project?.title} fallback="Untitled Project" />
              </h1>

              <div className="mb-4 flex items-center gap-6">
                <div className="flex items-center gap-1">
                  <span className="text-gray-500">Status:</span>
                  <Badge
                    className={`text-white capitalize hover:text-black ${isProjectActive || contractData?.status === 'accepted' ? 'bg-blue-500' : isDeadlineMissed ? 'bg-[#E82F2F] hover:bg-[#E82F2F]/80 hover:text-white' : 'bg-gray-500'} `}
                  >
                    {isProjectActive
                      ? 'Ongoing'
                      : contractData?.status === 'accepted'
                        ? 'Payment processing'
                        : isDeadlineMissed
                          ? 'Missed Deadline'
                          : contractData?.status.split('_').join(' ')}
                  </Badge>
                </div>
                <div className="flex items-center gap-1">
                  <MapPin className="h-4 w-4 text-gray-400" />
                  <span className="text-gray-600">
                    {contractData?.project?.city
                      ? `${contractData.project.city}, ${contractData.project.country}`
                      : contractData?.project?.country || ''}
                  </span>
                </div>
              </div>

              <p className="mb-4 whitespace-pre-line text-gray-600">
                {contractData?.project?.description
                  ? contractData.project.description.length > 300 && !showFullDescription
                    ? `${contractData.project.description.slice(0, 300)}...`
                    : contractData.project.description
                  : 'No description available'}
              </p>
              {contractData?.project?.description && contractData.project.description.length > 300 && (
                <button
                  onClick={() => setShowFullDescription(!showFullDescription)}
                  className="flex items-center gap-1 text-sm font-medium text-blue-500 underline"
                >
                  {showFullDescription ? 'Show Less' : 'View Details'}
                </button>
              )}
              {!isCashPayment &&
                contractData?.status === 'active' &&
                allBillFinish &&
                (contractData.paymentType === 'milestoneBased' ? paymentReleaseCheck : true) && (
                  <DisputeSection
                    status={contractData?.status}
                    checkDispute={checkDispute as any}
                    paymentType="escrow"
                    paymentReleaseCheck={false}
                    dispute={checkDisputeWithBuyer?.paymentResolvedTo === 'buyer' ? [checkDisputeWithBuyer] : (hasDispute as IDispute[])}
                    setDisputeModal={setDisputeModal}
                  />
                )}
              {/* {contractData?.status === 'active' &&
              allBillFinish &&
              (contractData.paymentType === 'milestoneBased' ? paymentReleaseCheck : true) ? (
                <div className="mt-6 border-t border-gray-100 pt-4">
                  <p className="text-gray-600">
                    {contractData?.dispute.length == 0 && `If you're facing any issues with this project, feel free to`}{' '}
                    {contractData?.dispute[0]?.raisedBy && contractData?.dispute[0]?.raisedBy === 'buyer' ? (
                      <span className="cursor-pointer font-medium text-red-500">
                        {' '}
                        The dispute was submitted by <span className="font-bold">Buyer</span>
                      </span>
                    ) : contractData?.dispute[0]?.raisedBy && contractData?.dispute[0]?.raisedBy === 'seller' ? (
                      <span className="cursor-pointer font-medium text-red-500"> Dispute submitted</span>
                    ) : (
                      <span onClick={() => setDisputeModal(true)} className="cursor-pointer font-medium text-emerald-500">
                        {' '}
                        Open a Dispute
                      </span>
                    )}
                    .
                    <Link href="#" className="text-primary font-medium">
                    Open a Dispute.
                  </Link>
                  </p>
                </div>
              ) : (
                <></>
              )} */}
            </section>

            {/* vat invoice requirement */}

            {/* Invoice section for fixed payment */}
            {contractData?.paymentType === 'projectBased' && (
              <div>
                {contractData?.vatRequired && !cashPayment && (
                  <VatInvoiceSection
                    status={contractData?.seller_vat?.status}
                    sellerId={contractData?.seller?.id}
                    contactId={contractData?.id}
                    reason={contractData?.seller_vat?.reason}
                    hasBuyerReleased={contractData?.bill?.apprByBuyer}
                  />
                )}
              </div>
            )}

            <section className="rounded-lg bg-white p-6 shadow-sm">
              <h2 className="mb-6 text-lg font-medium">Contract Details</h2>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Status</span>
                  <span
                    className={cn('text-primary font-medium capitalize', {
                      'text-[#E82F2F]': isDeadlineMissed
                    })}
                  >
                    {contractData?.status === 'active'
                      ? 'Accepted'
                      : contractData?.status === 'accepted'
                        ? 'Payment processing'
                        : isDeadlineMissed
                          ? 'Missed Deadline'
                          : contractData?.status?.split('_').join(' ')}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Total Amount</span>
                  <span className="font-medium">
                    {(() => {
                      const paymentType = contractData?.paymentType || 'hourly'

                      switch (paymentType) {
                        case 'projectBased':
                          return formatCurrency(contractData?.amount)
                        case 'milestoneBased':
                          // Calculate total from milestones or use maxAmount as fallback
                          const milestonesTotal = contractData?.milestones?.reduce(
                            (sum, milestone) => sum + Number(milestone.amount || 0),
                            0
                          )
                          return formatCurrency(milestonesTotal ? milestonesTotal.toString() : contractData?.project?.maxAmount)
                        case 'hourly':
                        default:
                          return `${formatCurrency(contractData?.amount)}`
                      }
                    })()}
                  </span>
                </div>

                {!isCashPayment && contractData?.paymentType === 'projectBased' && contractData?.deadline && (
                  <div className={cn('mb-8 flex items-center justify-between', isDeadlineMissed && 'items-start')}>
                    <div className="flex items-center gap-2 text-gray-600">
                      Submission Date
                      {isProjectOngoing &&
                        isPaymentReleased &&
                        !isExtendRequestPendingWhenDeadlineMissed &&
                        !isExtendRequestDeclinedWhenDeadlineMissed && <ExtendProjectDeadline contractData={contractData} />}
                    </div>
                    <div className="text-right">
                      <p className="font-medium">{format(new Date(contractData?.deadline.replace('Z', '')), 'PP')}</p>
                      {isDeadlineMissed && (
                        <>
                          {!isExtendRequestPendingWhenDeadlineMissed && !isExtendRequestDeclinedWhenDeadlineMissed && (
                            <p className="text-destructive font-inter mt-1 text-[13px]">You&apos;re late, the deadline is over</p>
                          )}
                          {isExtendRequestDeclinedWhenDeadlineMissed && (
                            <p className="text-destructive font-inter mt-1 text-[13px]">Deadline extension request rejected</p>
                          )}
                          {isExtendRequestPendingWhenDeadlineMissed && (
                            <p className="mt-1 text-[13px] text-gray-400">Already applied for deadline extend</p>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                )}

                <JobCategoryCard categoryInfo={categoryInfo} />

                <div className="my-3 flex items-center justify-between">
                  <span className="text-gray-600">Created</span>
                  <span className="font-medium">{formatDate(contractData?.createdAt)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Payment Type</span>
                  <PaymentTypeDisplay type={contractData?.paymentType} />
                </div>
              </div>
            </section>

            {contractData?.milestones.length > 0 ? (
              <section className="rounded-lg bg-white p-6 shadow-sm">
                <h2 className="mb-6 text-lg font-medium">Milestone</h2>
                <MilestoneSection
                  formatDate={formatDate}
                  dispute={checkDisputeWithBuyer?.paymentResolvedTo === 'buyer' ? [checkDisputeWithBuyer] : (hasDispute as any)}
                  contractData={contractData}
                />
              </section>
            ) : (
              <></>
            )}
          </div>

          {/* Right Column - Client Info */}
          <div className="lg:col-span-1">
            <div className="rounded-lg bg-white p-6 shadow-sm">
              {!contractData?.milestones.length && contractData?.status === 'active' && (
                <>
                  {contractData?.bill?.released || contractData?.bill?.apprByBuyer || requestPayment ? (
                    <div className="bg-primary/20 my-2 rounded p-2 text-sm">
                      {contractData?.bill?.released
                        ? 'Admin has sent the payment to your account.'
                        : contractData?.bill?.apprByBuyer
                          ? 'Payment approved by buyer. Admin will send the payment to your account.'
                          : 'Payment Request submitted'}
                    </div>
                  ) : !contractData.bill?.payWithCash ? (
                    <Button
                      variant="outline"
                      className="mb-4 w-full"
                      onClick={() => setIsConfirmOpen(true)}
                      disabled={
                        requestPayment || contractData?.bill?.apprByBuyer || hasDispute.length > 0
                          ? true
                          : false || checkDisputeWithBuyer?.paymentResolvedTo === 'buyer'
                      }
                    >
                      Request for Payment
                    </Button>
                  ) : (
                    <div className="mb-4 w-full rounded-lg border border-gray-200 bg-gray-50 p-4 text-center text-sm text-gray-700 shadow-sm">
                      Cash Payment.
                    </div>
                  )}
                  {/* <Button
                    variant="outline"
                    className="mb-4 w-full"
                    onClick={() => setIsConfirmOpen(true)}
                    // disabled={requestPayment || contractData?.bill?.apprByBuyer}
                  >
                    Request for Payment
                  </Button> */}
                  <Dialog open={isConfirmOpen} onOpenChange={setIsConfirmOpen}>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Confirm Payment Request</DialogTitle>
                        <DialogDescription>
                          Are you sure you want to request payment for <span className="font-medium">{contractData?.project?.title}</span>?
                          This will notify the client that this Project is ready for payment.
                        </DialogDescription>
                      </DialogHeader>
                      <div className="flex items-center justify-end gap-2">
                        <Button variant="outline" onClick={() => setIsConfirmOpen(false)} disabled={isLoading}>
                          Cancel
                        </Button>
                        <Button onClick={confirmPaymentRequest} disabled={isLoading} isLoading={isLoading}>
                          Confirm Request
                        </Button>
                      </div>
                    </DialogContent>
                  </Dialog>
                </>
              )}
              {contractData?.status === 'accepted' ? (
                <div className="mb-4 flex items-center gap-2 rounded-md bg-yellow-50 p-4 text-sm text-yellow-800">
                  <svg className="h-5 w-5 shrink-0 text-yellow-500" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" fill="none" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4m0 4h.01" />
                  </svg>
                  <span>
                    Waiting for the buyer to complete the payment. Once the payment is confirmed, you can start working on the project.
                  </span>
                </div>
              ) : null}
              <h2 className="mb-6 text-lg font-medium">About the Client</h2>

              <div className="space-y-4">
                {contractData?.buyer?.paymentVerified && (
                  <div className="flex items-center gap-2">
                    <CheckCircle className="text-primary h-5 w-5 shrink-0" />
                    <span>Payment verified</span>
                  </div>
                )}

                <div className="flex items-center gap-2">
                  <MapPin className="text-primary h-5 w-5 shrink-0" />
                  <span>
                    {contractData?.buyer?.user?.address?.city
                      ? `${contractData?.buyer?.user?.address?.city}, ${contractData?.buyer?.user?.address?.country || ''}`
                      : contractData?.buyer?.user?.address?.country || ''}
                  </span>
                </div>
                <Separator />

                <div className="flex items-center gap-2">
                  <Calendar size={16} className="shrink-0 text-gray-500" />
                  <span className="text-sm text-gray-700">Member since {formatDate(contractData?.buyer?.createdAt)}</span>
                </div>

                <div className="flex items-center gap-2">
                  <Icons.cash size={16} className="shrink-0 text-gray-500" />
                  <span className="text-sm text-gray-700">{formatCurrency(contractData?.buyer?.totalSpent)} Total spent</span>
                </div>
                <div className="flex items-center gap-2">
                  <Briefcase size={16} className="shrink-0 text-gray-500" />
                  <span className="text-sm text-gray-700">{contractData?.buyer?.ongoingProjectsCount || 0} ongoing projects</span>
                </div>

                <div className="flex items-center gap-2">
                  <Users size={16} className="shrink-0 text-gray-500" />
                  <span className="text-sm text-gray-700">{contractData?.buyer?.ongoingProjectsCount || 0} active</span>
                </div>

                <div className="flex items-center gap-2">
                  <Briefcase size={16} className="shrink-0 text-gray-500" />
                  <span className="text-sm text-gray-700">{contractData?.buyer?.completedProjects || 0} Jobs Completed</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
      <DisputeMOdal
        disputeModal={disputeModal}
        setDisputeModal={setDisputeModal}
        contractId={contractData?.id || ''}
        milestoneId={currentMilestone?.id}
      />
    </div>
  )
}
