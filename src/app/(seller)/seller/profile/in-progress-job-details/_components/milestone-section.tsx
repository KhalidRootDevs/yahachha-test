'use client'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { useUpdateBillMutation } from '@/store/features/bill/billApi'
import { IDispute, Milestone, TContractData } from '@/types'
import { format } from 'date-fns'
import { Calendar, CheckCircle, Clock } from 'lucide-react'
import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import ExtendMilestoneDeadline from './extend-milestone-deadline'
import MilestoneVatUploadContainer from './milestone-vat-upload-container'

type MilestoneSectionProps = {
  formatDate: (date: string | undefined | null) => string
  dispute: IDispute
  contractData: TContractData
}

export function MilestoneSection({ formatDate, dispute, contractData }: MilestoneSectionProps) {
  const milestones = contractData?.milestones
  const vatRequired = contractData?.vatRequired
  const sellerId = contractData?.seller?.id
  const isExtendRequestPending = contractData?.deadlineExtendRequests?.some(req => req.status === 'pending')
  const isExtendRequestDeclined = contractData?.deadlineExtendRequests?.[0]?.status === 'declined'

  const [milestoneClone, setMilestoneClone] = useState<Milestone[]>(milestones)
  const [isConfirmOpen, setIsConfirmOpen] = useState(false)
  const [selectedMilestone, setSelectedMilestone] = useState<Milestone | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [updateBill, { isLoading: billLoading }] = useUpdateBillMutation()

  useEffect(() => {
    setMilestoneClone(milestones)
  }, [milestones])

  if (!milestoneClone || milestoneClone.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-gray-200 py-8 text-center text-gray-500">
        No milestones have been created for this contract yet.
      </div>
    )
  }

  const handleRequestPayment = (milestone: Milestone) => {
    setSelectedMilestone(milestone)
    setIsConfirmOpen(true)
  }

  const confirmPaymentRequest = async () => {
    if (!selectedMilestone) return
    setIsLoading(true)
    try {
      await updateBill({ id: selectedMilestone?.bill?.id, data: { reqBySeller: true } })
        .unwrap()
        .then((res: any) => {
          if (res.id) {
            toast.success('Payment request sent successfully!')
            setSelectedMilestone(null)
            setMilestoneClone((prev: any) =>
              prev.map((m: any) =>
                m.id === selectedMilestone.id
                  ? {
                      ...m,
                      bill: {
                        ...m.bill,
                        reqBySeller: true
                      }
                    }
                  : m
              )
            )
          } else {
            toast.error('Payment request failed. Try again later.')
          }
        })

        .catch((error: any) => {
          console.error('Update bill error:', error)
          toast.error(error?.data?.message || 'Failed to send payment request.')
        })
    } catch (error) {
      console.error('Error changing project status:', error)
      toast.error('Payment request failed. Try again later.')
    } finally {
      setIsLoading(false)
      setIsConfirmOpen(false)
    }
  }

  // Find the first milestone with status 'not_started'
  const firstRequestableMilestoneIndex = milestoneClone.findIndex(
    milestone => milestone.bill && !milestone.bill.released && !milestone.bill.reqBySeller && !milestone.bill.apprByBuyer
  )

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'paid':
        return (
          <Badge className="bg-green-100 text-green-800 hover:bg-green-100">
            <CheckCircle className="mr-1 h-3 w-3" /> Paid
          </Badge>
        )
      case 'pending':
        return (
          <Badge className="bg-amber-100 text-amber-800 hover:bg-amber-100">
            <Clock className="mr-1 h-3 w-3" /> Payment Requested
          </Badge>
        )
      case 'deadline_exceeded':
        return <Badge className="bg-[#E82F2F] text-white hover:bg-[#E82F2F]/80">Missed Deadline</Badge>
      case 'not_started':
        return <></>
      default:
        return <Badge variant="outline">{status?.split('_').join(' ')}</Badge>
    }
  }

  // vat invoice section==>

  return (
    <>
      <div className="space-y-6">
        {milestoneClone.map((milestone, index) => {
          const isCashPayment = milestone?.bill?.payWithCash === true
          const isPaymentReleased = milestone?.bill && !milestone?.bill?.apprByBuyer
          const isDeadlineMissed = milestone.status === 'deadline_exceeded'
          const isMilestoneCompleted = milestone.status === 'completed'
          const isAtLeastOneMilestoneStarted = !milestoneClone.every(m => m.status === 'not_started')
          const isExtendRequestPendingWhenDeadlineMissed = isExtendRequestPending && isDeadlineMissed
          const isExtendRequestDeclinedWhenDeadlineMissed = isExtendRequestDeclined && isDeadlineMissed

          return (
            <div
              key={milestone.id}
              className={`${index < milestoneClone.length - 1 ? 'border-b border-gray-100 pb-4' : ''} space-y-4 rounded-lg transition-colors hover:bg-gray-50`}
            >
              <div className={`flex flex-col justify-between gap-4 rounded-lg p-4 sm:flex-row sm:items-center`}>
                {/* Milestone Info */}
                <div className="w-full flex-1">
                  <div className="mb-1 flex items-center gap-2">
                    <h3 className="font-semibold text-gray-700 md:text-lg">{milestone.title || `Milestone ${index + 1}`}</h3>
                    <span className="capitalize">{getStatusBadge(milestone.status)}</span>
                  </div>

                  {milestone.description && <p className="mb-2 text-sm text-gray-600">{milestone.description}</p>}

                  {milestone.date && (
                    <div className="flex w-full items-center text-sm text-gray-500">
                      <Calendar className="mr-1 h-3 w-3" />
                      <p className="mr-3">{format(new Date(milestone.date.replace('Z', '')), 'PP')}</p>

                      {/* Show Extend Modal When at least one milestone is started */}
                      {isAtLeastOneMilestoneStarted &&
                        isPaymentReleased &&
                        !isCashPayment &&
                        !isMilestoneCompleted &&
                        !isExtendRequestPendingWhenDeadlineMissed &&
                        !isExtendRequestDeclinedWhenDeadlineMissed && (
                          <ExtendMilestoneDeadline milestone={milestone} contractData={contractData} />
                        )}
                    </div>
                  )}
                  {!isCashPayment && isDeadlineMissed && (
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

                {/* Payment info */}
                <div className="flex items-center gap-4 self-end sm:self-center">
                  <div className="space-y-1">
                    <div className="text-end text-sm font-bold text-gray-700 md:text-base lg:text-xl">
                      NPR {(milestone.amount || 0).toLocaleString()}
                    </div>

                    <PaymentStatus bill={milestone.bill} />
                    {index === firstRequestableMilestoneIndex && milestone.bill && milestone.status === 'active' && (
                      <Button
                        disabled={Array.isArray(dispute) && dispute.length !== 0}
                        onClick={() => handleRequestPayment(milestone)}
                        className="whitespace-nowrap"
                      >
                        Request Payment
                      </Button>
                    )}
                  </div>
                </div>
              </div>
              {/* Vat Invoice Section */}
              {milestone?.bill && vatRequired && milestone?.vatRequired && (
                <MilestoneVatUploadContainer
                  milestoneId={milestone?.bill?.milestoneId}
                  sellerId={sellerId}
                  status={milestone?.seller_vat && milestone?.seller_vat?.status}
                  reason={milestone?.seller_vat?.reason && milestone?.seller_vat?.reason}
                  hasBuyerReleased={milestone?.vatRequired && milestone?.bill && milestone?.bill?.apprByBuyer}
                />
              )}
            </div>
          )
        })}
      </div>

      <Dialog open={isConfirmOpen} onOpenChange={setIsConfirmOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm Payment Request</DialogTitle>
            <DialogDescription>
              Are you sure you want to request payment for <span className="font-medium">{selectedMilestone?.title}</span>? This will notify
              the client that this milestone is ready for payment.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:gap-2">
            <Button variant="outline" onClick={() => setIsConfirmOpen(false)} disabled={isLoading}>
              Cancel
            </Button>
            <Button onClick={confirmPaymentRequest} disabled={isLoading}>
              {isLoading ? 'Processing...' : 'Confirm Request'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}

// Payment status component
const PaymentStatus = ({ bill }: any) => {
  if (!bill) return null

  if (bill.released) {
    return <Badge className="bg-green-100 text-green-800 hover:bg-green-100">Payment received</Badge>
  }

  if (bill.apprByBuyer) {
    return <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-100">Payment approved</Badge>
  }

  if (bill.reqBySeller) {
    return <Badge className="bg-amber-100 text-amber-800 hover:bg-amber-100">Payment requested</Badge>
  }
  if (bill?.paymentStatus === 'pending' || bill?.paymentStatus === 'failed') {
    return (
      <Badge className="flex items-center gap-1 bg-yellow-100 text-blue-800 hover:bg-blue-100">
        <CheckCircle className="h-3 w-3" /> Payment Pending
      </Badge>
    )
  }
  if (bill.apprByBuyer === false) {
    return (
      <Badge className="flex items-center gap-1 bg-blue-100 text-blue-800 hover:bg-blue-100">
        <CheckCircle className="h-3 w-3" /> Milestone started
      </Badge>
    )
  }

  return null
}
