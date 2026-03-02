'use client'
import DisputeSection from '@/components/jobAndContract/DisputeSection'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { useAppSelector } from '@/hooks/use-store'
import { formatDate, formatPriceWithUs } from '@/lib/utils'
import { buyerRoutes } from '@/routes/routes'
import { useUpdateBillMutation } from '@/store/features/bill/billApi'
import { useUpdateContractMutation } from '@/store/features/contract/contractApi'
import { DeadlineExtension, IDispute, IReviews, JobContractDetailsProps, Milestone } from '@/types'
import { buildImagePath } from '@/utils/buildImagePath'
import { useSocketContractUpdate } from '@/utils/socket-info/contract-update'
import { format } from 'date-fns'
import { BadgeCheck, CircleCheckBig, Clock, CreditCard, InfoIcon, Lightbulb, MapPin, Undo2 } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import ContractDetailsStatus from '../contract-details-status'
import SellerVatDocuments from '../seller-vat-documents'
import DisputeMOdal from './active/DisputeMOdal'
import CancelContract from './pending/CancelContract'
import EditContract from './pending/EditContract'
import RequestDeadlineExtensionModal from './RequestDeadlineExtensionModal'
import RequestMilestoneDeadlineExtensionModal from './RequestMilestoneDeadlineExtensionModal'
import ReviewCard from './review/ReviewCard'
import ReviewSubmit from './review/ReviewSubmit'

export default function JobContractDetails({
  role,
  contractId,
  title,
  status,
  location,
  description,
  totalAmount,
  category,
  paymentDate,
  milestones,
  paymentType,
  userWithSellerInfo,
  toId,
  projectId,
  reviews,
  dispute,
  bill,
  vatRequired,
  vatDocAdminApproval,
  deadline,
  deadlineExtendRequests
}: JobContractDetailsProps) {
  const router = useRouter()

  const [milestoneClone, setMilestoneClone] = useState<Milestone[] | null>(milestones || null)
  const [isConfirmOpen, setIsConfirmOpen] = useState(false)
  const [milestoneConfirmPaymentModal, setMilestoneConfirmPaymentModal] = useState<any>({
    status: false,
    title: '',
    billId: ''
  })
  const [cancelContract, setCancelContract] = useState(false)
  const [editContract, setEditContract] = useState(false)
  const [disputeModal, setDisputeModal] = useState(false)
  const [showFullDescription, setShowFullDescription] = useState(false)
  const [reviewSubmitModal, setReviewSubmitModal] = useState(false)
  const [extensionModalOpen, setExtensionModalOpen] = useState(false)
  const [milestoneExtensionModalOpen, setMilestoneExtensionModalOpen] = useState(false)
  const [selectedExtensionRequest, setSelectedExtensionRequest] = useState<any>(null)
  const [requestPayment, setRequestPayment] = useState(bill?.apprByBuyer)
  const [updateBill, { isLoading: billLoading }] = useUpdateBillMutation()
  const [updateContract, { isLoading: updateContractStatus }] = useUpdateContractMutation()
  const { user } = useAppSelector(state => state.auth)
  const isReview = reviews.find((i: IReviews) => {
    if (i.contractId === contractId) {
      if (user.user.id === i.users_reviews_fromIdTousers.id) {
        return i
      }
    }
  })

  useEffect(() => {
    setMilestoneClone(milestones || null)
  }, [milestones])

  const hasDispute = (Array.isArray(dispute) && dispute.filter(d => ['open', 'pending'].includes(d.status))) || []
  const checkDisputeWithBuyer = [...(dispute || [])].reverse().find(d => d.status === 'resolved')

  const allBillFinish =
    paymentType === 'milestoneBased'
      ? ((milestoneClone?.every(m => m.bill?.released) || checkDisputeWithBuyer?.paymentResolvedTo === 'buyer') ?? false)
      : bill?.payWithCash || bill?.released || checkDisputeWithBuyer?.paymentResolvedTo === 'buyer'

  // revalidate in a thsi section with new data update
  useSocketContractUpdate({
    pathUrl: buyerRoutes.contractDetails(contractId, status)
  })

  // Get the last milestone where bill is present (latest bill info)
  const currentMilestone = milestoneClone ? [...milestoneClone].reverse().find(m => m.bill != null) : null
  // Get the last milestone where bill is admin released or buyer released
  const paymentReleaseCheck = currentMilestone?.bill?.released == false && currentMilestone?.bill?.apprByBuyer === false
  const milestonCheckeBillAdminReleaseAndapprByBuyer = milestoneClone?.every(m => {
    if (m.bill?.released === true || m.bill?.apprByBuyer) {
      return true
    }
  })
  const cancelButtonOpen =
    paymentType === 'milestoneBased' ? milestonCheckeBillAdminReleaseAndapprByBuyer : bill?.apprByBuyer ? bill?.apprByBuyer : bill?.released

  const checkDispute =
    paymentType === 'milestoneBased'
      ? milestoneClone?.find(m => {
          if (m.bill?.released === false && m.bill?.apprByBuyer === false) {
            return true
          }
        }) || false
      : bill?.released == false && bill?.apprByBuyer == false

  const releasePayment = async (billId: string) => {
    try {
      await updateBill({ id: billId, data: { apprByBuyer: true } })
        .unwrap()
        .then((res: any) => {
          if (res.id) {
            toast.success('Payment request sent successfully!')
            setRequestPayment(true)
            setMilestoneConfirmPaymentModal({ ...milestoneConfirmPaymentModal, status: false })
            setMilestoneClone(prev =>
              prev ? prev.map(m => (m.bill && m.bill.id === billId ? { ...m, bill: { ...m.bill, apprByBuyer: true } } : m)) : prev
            )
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

  const projectEnd = async () => {
    updateContract({ id: contractId, data: { status: 'ended' } })
      .unwrap()
      .then((res: any) => {
        if (res?.id) {
          setCancelContract(false)
          setReviewSubmitModal(true)
          // if (!reviewSubmitModal) {
          // toast.success('Contract Complete successfully')
          // }
          // Redirect to the job post page after cancellation
          // push(buyerRoutes.jobPost(`t=all-contract&ac=complete`))
        } else {
          toast.error('Something went wrong! Please try again later')
        }
      })
      .catch(() => {
        toast.error('Something went wrong! Please try again later')
      })
  }
  function getPayNowMilestoneIndex(milestones: Milestone[]): number {
    for (let i = 0; i < milestones.length - 1; i++) {
      const current = milestones[i]
      const next = milestones[i + 1]

      const billOk = current.bill?.released === true && current.bill?.apprByBuyer === true
      const bilPanding = ['pending', 'failed', 'canceled'].includes(current.bill?.paymentStatus ?? '') as any

      const buyerApprove = current.bill?.apprByBuyer === true

      const disputeOk = current.dispute?.some(d => d.status === 'resolved' && d.paymentResolvedTo === 'seller')

      if ((billOk || disputeOk || buyerApprove) && next?.status === 'not_started') {
        return i + 1
      }
      if (bilPanding) {
        return i
      }
    }
    const milestoneAllBillNull = milestones.every(m => m.bill === null)
    return milestoneAllBillNull ? 0 : -1 // No eligible milestone found
  }

  const payNowIndex = getPayNowMilestoneIndex(milestoneClone || [])
  const cashPayment = bill?.payWithCash || false

  const isPendingRequest = deadlineExtendRequests?.some(item => item.status === 'pending')

  return (
    <div className="w-full font-sans">
      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        <div className="overflow-hidden md:col-span-2">
          <div className="rounded-lg border">
            {/* Job Header */}
            <div className="border-b p-6">
              <h1 className="mb-4 text-2xl font-bold text-gray-800">{title}</h1>
              <div className="text-gray-500items-center mb-4 flex flex-wrap gap-6 text-sm">
                <div className="flex items-center gap-1">
                  <Lightbulb className="mr-1 h-4 w-4 shrink-0 text-gray-500" />
                  <span className="text-sm font-medium text-gray-600">Status:</span>

                  <ContractDetailsStatus status={status} />
                </div>

                <div className="flex items-center gap-1">
                  <MapPin className="h-4 w-4 shrink-0" />
                  {location}
                </div>
              </div>
              {/* <p className="mb-4 text-gray-600">{description}</p> */}
              <p className="mb-4 whitespace-pre-line text-gray-600">
                {description.length > 300 && !showFullDescription ? `${description.slice(0, 300)}...` : description}
              </p>
              {description.length > 300 && (
                <button
                  onClick={() => setShowFullDescription(!showFullDescription)}
                  className="flex items-center gap-1 text-sm font-medium text-blue-500 underline"
                >
                  {showFullDescription ? 'Show Less' : 'View Details'}
                </button>
              )}
            </div>

            {/* dispute Message */}
            {!bill?.payWithCash &&
              status === 'active' &&
              checkDispute &&
              (paymentType === 'milestoneBased' ? paymentReleaseCheck : true) && (
                <DisputeSection
                  status={status}
                  checkDispute={checkDispute as any}
                  paymentType="escrow"
                  paymentReleaseCheck={false}
                  dispute={checkDisputeWithBuyer?.paymentResolvedTo === 'buyer' ? [checkDisputeWithBuyer] : (hasDispute as IDispute[])}
                  setDisputeModal={setDisputeModal}
                />
              )}

            {/* Contract Details */}
            <div className="p-2 sm:p-6">
              <h2 className="mb-6 text-xl font-bold text-gray-800">Contract Details</h2>

              <div className="divide-y">
                <div className="flex justify-between py-4">
                  <span className="text-gray-600">Status</span>

                  <ContractDetailsStatus status={status} />
                </div>

                <div className="flex justify-between py-4">
                  <span className="text-gray-600">Total Amount</span>
                  <span className="font-medium">NPR {formatPriceWithUs(Number(totalAmount))}</span>
                </div>

                {bill?.payWithCash !== true && paymentType === 'projectBased' && deadline && (
                  <div className="flex justify-between py-4">
                    <div className="flex items-center gap-2 text-gray-600">
                      <div>Submission Date</div>
                      {isPendingRequest && bill?.reqBySeller === false && (
                        <Badge variant="secondary" className="gap-2">
                          <InfoIcon className="size-4" />
                          Requested To Extend
                        </Badge>
                      )}
                    </div>
                    {
                      <div className="text-right">
                        <p className="font-medium">{format(new Date(deadline.replace('Z', '')), 'PP')}</p>
                        {status === 'deadline_exceeded' && (
                          <p className="text-destructive font-inter text-right text-[13px]">The deadline is over</p>
                        )}
                      </div>
                    }
                  </div>
                )}

                <div className="flex justify-between py-4">
                  <span className="text-gray-600">Job Category</span>
                  <span className="font-medium">{category || 'no Category '}</span>
                </div>
              </div>
            </div>
            <div className="border-b p-2 text-sm text-gray-600 sm:p-6">
              <h2 className="pb-4 text-xl font-bold text-gray-800">Payment Terms</h2>
              {paymentType === 'milestoneBased' ? (
                <div className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm">
                  {milestoneClone?.map((milestone, index) => {
                    const bill = milestone.bill
                    const isVatRequired = milestone?.vatRequired
                    const adminApproval = milestone?.bill?.released
                    const hasBuyerReleasedPayment = milestone?.bill?.apprByBuyer
                    const disputeReleased = milestone?.dispute?.find(d => ['open', 'pending'].includes(d.status))
                    return (
                      <div
                        key={index}
                        className={`group transition-all duration-300 hover:bg-gray-50 ${index < milestoneClone.length - 1 ? 'border-b border-gray-200' : ''}`}
                      >
                        {/* Milestone Information */}
                        <div className={`flex gap-4 p-4 md:justify-between md:p-5 xl:p-6`}>
                          {/* Milestone details */}
                          <div className="flex-1">
                            <h3 className="mb-1 flex items-center gap-1 font-semibold text-gray-700 md:text-lg">
                              {milestone.title}

                              {/* <span>
                                {adminApproval ? (
                                  <CircleCheckBig className="size-4 text-gray-700" />
                                ) : (
                                  <Clock className="size-4 text-gray-700" />
                                )}
                              </span> */}
                            </h3>

                            <div className="flex flex-wrap items-center gap-2 text-sm text-gray-500">
                              {typeof milestone?.date === 'string' ? format(new Date(milestone.date.replace('Z', '')), 'dd MMM, yyyy') : ''}
                              {deadlineExtendRequests?.find(
                                req => req.status === 'pending' && req.new_deadline?.some(nd => nd.milestoneId === milestone.id)
                              ) &&
                                bill &&
                                !bill?.apprByBuyer &&
                                bill?.payWithCash !== true &&
                                (milestone.status === 'deadline_exceeded' ||
                                  milestone.status === 'active' ||
                                  milestone.status === 'submitted') && (
                                  <Badge variant="secondary" className="gap-2">
                                    <InfoIcon className="size-4" />
                                    Requested To Extend
                                  </Badge>
                                )}
                            </div>
                            {milestone.status === 'deadline_exceeded' && bill?.payWithCash !== true && (
                              <p className="text-destructive font-inter mt-1 text-[13px]">The deadline is over</p>
                            )}
                          </div>

                          {/* Payment information */}
                          <div className="flex flex-col items-end gap-2 self-start md:self-center md:text-right">
                            <div className="flex items-center gap-1 text-end text-sm font-bold text-gray-700 md:text-base lg:text-xl">
                              <span>
                                {adminApproval ? (
                                  <CircleCheckBig className="size-4 text-gray-700" />
                                ) : (
                                  <Clock className="size-4 text-gray-700" />
                                )}
                              </span>
                              NPR {milestone.amount}
                            </div>

                            {/* Status badges */}

                            {(bill?.apprByBuyer && bill?.released) || bill?.released ? (
                              <StatusBadge variant="green">
                                {/* <CheckCircle className="mr-1 h-3 w-3" /> */}
                                Payment completed
                              </StatusBadge>
                            ) : bill?.reqBySeller && !bill?.apprByBuyer ? (
                              <StatusBadge variant="blue">
                                {/* <CheckCircle className="mr-1 h-3 w-3" /> */}
                                Payment requested
                              </StatusBadge>
                            ) : bill?.apprByBuyer && !bill?.released ? (
                              <StatusBadge variant="yellow">
                                {/* <ArrowRight className="mr-1 h-3 w-3" /> */}
                                Awaiting admin approval
                              </StatusBadge>
                            ) : (
                              !bill?.reqBySeller &&
                              !bill?.apprByBuyer &&
                              bill?.released && (
                                <StatusBadge variant="green">
                                  {/* <CheckCircle className="mr-1 h-3 w-3" /> */}
                                  Payment completed By Admin
                                </StatusBadge>
                              )
                            )}
                            {/*

                            {/* Action buttons */}
                            <div className="mt-1 flex flex-wrap gap-2">
                              {/* Milestone Extension Button */}
                              {milestone.bill?.reqBySeller === false &&
                              deadlineExtendRequests?.find(
                                req => req.status === 'pending' && req.new_deadline?.some(nd => nd.milestoneId === milestone.id)
                              ) ? (
                                <>
                                  {bill &&
                                    !bill?.apprByBuyer &&
                                    bill?.payWithCash !== true &&
                                    (milestone.status === 'deadline_exceeded' || milestone.status === 'active') && (
                                      <Button
                                        // variant="outline"
                                        onClick={() => {
                                          const req = deadlineExtendRequests?.find(
                                            r => r.status === 'pending' && r.new_deadline?.some(nd => nd.milestoneId === milestone.id)
                                          )
                                          setSelectedExtensionRequest(req)
                                          setMilestoneExtensionModalOpen(true)
                                        }}
                                        className="inline-flex h-9 items-center justify-center rounded-md px-3 py-1 text-sm font-medium transition-colors"
                                      >
                                        Review Request
                                      </Button>
                                    )}
                                </>
                              ) : (
                                <>
                                  {!bill?.apprByBuyer && bill && (milestone.status === 'active' || milestone.status === 'submitted') && (
                                    <Button
                                      onClick={() =>
                                        setMilestoneConfirmPaymentModal({
                                          title: milestone?.title,
                                          status: true,
                                          billId: milestone?.bill?.id
                                        })
                                      }
                                      disabled={
                                        hasDispute.length !== 0 || checkDisputeWithBuyer?.paymentResolvedTo === 'buyer' ? true : false
                                      }
                                      className="inline-flex h-9 items-center justify-center rounded-md border border-blue-600 bg-transparent px-3 py-1 text-sm font-medium text-blue-600 transition-colors hover:bg-blue-600 hover:text-white"
                                    >
                                      {role === 'buyer' ? 'Release payment' : 'Request Payment'}
                                    </Button>
                                  )}
                                </>
                              )}

                              {/* Pay Now & Start button milestone base*/}
                              {index === payNowIndex &&
                                (status === 'accepted' || status === 'active') &&
                                (hasDispute.length !== 0 ? (
                                  <Button
                                    variant="outline"
                                    disabled={true}
                                    className="w-full transform cursor-not-allowed border border-red-500 bg-transparent text-red-500 duration-300 hover:text-red-500"
                                  >
                                    Pay & Start
                                  </Button>
                                ) : (
                                  <Link
                                    href={buyerRoutes.projectPayment(
                                      paymentType === 'milestoneBased' ? 'milestone' : 'contract',
                                      milestone?.id
                                    )}
                                    className="inline-flex h-9 items-center justify-center rounded-md border border-blue-600 bg-transparent px-3 py-1 text-sm font-medium text-blue-600 transition-colors hover:bg-blue-600 hover:text-white"
                                  >
                                    <CreditCard className="mr-1.5 h-3.5 w-3.5" />
                                    Pay & Start
                                  </Link>
                                ))}
                            </div>
                          </div>
                        </div>

                        {/* VAT Info */}
                        {hasBuyerReleasedPayment && isVatRequired && (
                          <div className="px-5 pb-6">
                            <SellerVatDocuments
                              id={milestone.id}
                              vatDocAdminApproval={milestone?.seller_vat?.status}
                              paymentType={paymentType}
                            />
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              ) : (
                <div className="flex items-center justify-between py-4">
                  <div className="flex flex-col items-start">
                    <span className="font-bold text-gray-600">
                      {paymentType == 'hourly' ? paymentType : paymentType === 'projectBased' ? 'Fixed' : ''}
                    </span>
                    <span className="text-gray-600">{formatDate(paymentDate || '')}</span>
                  </div>
                  <span className="font-medium">
                    NPR {totalAmount}
                    {/* {priceTime(paymentType)} */}
                  </span>
                </div>
              )}
            </div>
          </div>
          <br />
          {status === 'ended' && reviews.length > 0 ? <ReviewCard reviews={reviews} /> : <></>}
        </div>
        <div>
          {/* proposal submit */}
          {status === 'pending' ? (
            <div className="mb-5 space-y-4">
              <Button
                onClick={() => setEditContract(true)}
                className="text-primary border-primary hover:bg-primary w-full transform border bg-transparent duration-200 hover:text-white"
              >
                Edit Contracts
              </Button>
              <Button
                onClick={() => setCancelContract(true)}
                variant="destructive"
                className="w-full transform rounded-sm border-red-500 duration-200 hover:bg-red-500 hover:text-white"
              >
                Cancel Contract
              </Button>
            </div>
          ) : status === 'active' ? (
            <div className="mb-5 space-y-4">
              {
                allBillFinish ? (
                  <div>
                    <Button disabled={!!isReview} onClick={() => projectEnd()} className="w-full">
                      Finish Project
                    </Button>
                  </div>
                ) : paymentType === 'projectBased' ? (
                  bill?.reqBySeller && requestPayment ? (
                    <div className="mb-4 w-full rounded-md bg-emerald-50 p-3 text-center text-emerald-700">
                      {bill?.released ? 'Payment complete' : 'Waiting for admin to send payment to seller'}
                    </div>
                  ) : (
                    <>
                      {bill?.reqBySeller && (
                        <div className="mb-2 rounded bg-yellow-50 px-2 py-1 text-center text-xs text-black">
                          Seller has requested payment for this project.
                        </div>
                      )}
                      {isPendingRequest && bill?.reqBySeller === false ? (
                        <Button
                          variant="outline"
                          onClick={() => setExtensionModalOpen(true)}
                          className="text-primary border-primary w-full transform border bg-white px-0.5 duration-300 hover:text-white"
                        >
                          Review Request
                        </Button>
                      ) : (
                        <Button
                          variant="outline"
                          onClick={() => setIsConfirmOpen(true)}
                          disabled={hasDispute.length !== 0 || billLoading || requestPayment}
                          isLoading={billLoading}
                          className="text-primary border-primary w-full transform border bg-white px-0.5 duration-300 hover:text-white"
                        >
                          Release Payment
                        </Button>
                      )}
                    </>
                  )
                ) : (
                  <></>
                )
                // new
              }
              {/* cancel contract with payment completed */}
              {!cancelButtonOpen
                ? !bill?.payWithCash && (
                    <Button
                      variant="outline"
                      disabled={
                        hasDispute.length !== 0 || checkDisputeWithBuyer?.paymentResolvedTo === 'buyer'
                          ? true
                          : false || (paymentType === 'milestoneBased' && !paymentReleaseCheck)
                      }
                      onClick={() => setDisputeModal(true)}
                      className="w-full rounded-sm border-red-500 text-red-500"
                    >
                      Cancel Contract
                    </Button>
                  )
                : ''}
            </div>
          ) : status === 'accepted' ? (
            <div className="mb-5 space-y-4">
              {/* Pay now & Start project base */}
              {hasDispute.length !== 0 ? (
                paymentType !== 'milestoneBased' && (
                  <Button
                    variant="outline"
                    disabled={hasDispute.length !== 0}
                    className="text-primary border-primary w-full transform border bg-transparent duration-300 hover:text-white"
                  >
                    Pay & Start
                  </Button>
                )
              ) : paymentType !== 'milestoneBased' ? (
                <Link
                  href={buyerRoutes.projectPayment('contract', contractId)}
                  className="text-primary hover:bg-primary border-primary block w-full transform rounded-md border bg-transparent py-1 text-center duration-300 hover:text-white"
                >
                  Pay & Start
                </Link>
              ) : (
                <></>
              )}
              {/* contract start / accepted cancel contract */}
              <Button
                variant="outline"
                disabled={hasDispute.length !== 0}
                onClick={() => setCancelContract(true)}
                className="w-full rounded-sm border-red-500 text-red-500"
              >
                Cancel Contract
              </Button>
            </div>
          ) : status === 'rejected' ? (
            <div className="mb-4 w-full rounded-md bg-red-50 p-3 text-center text-red-700">
              This project has been rejected by the seller. If you have questions or need assistance, please{' '}
              <a href="/contact-us" className="font-semibold text-blue-600 underline hover:text-blue-800">
                contact support
              </a>
              .
            </div>
          ) : status === 'withdrawn' ? (
            <div className="mb-4 w-full rounded-md bg-red-50 p-3 text-center text-red-700">
              This project has been withdrawn by you. If you have questions or need assistance, please{' '}
              <a href="/contact-us" className="font-semibold text-blue-600 underline hover:text-blue-800">
                contact support
              </a>
              .
            </div>
          ) : status === 'deadline_exceeded' ? (
            <>
              {isPendingRequest && (
                <Button
                  variant="outline"
                  onClick={() => setExtensionModalOpen(true)}
                  className="text-primary border-primary mb-4 w-full transform border bg-white px-0.5 duration-300 hover:text-white"
                >
                  Review Request
                </Button>
              )}
              <Button
                variant="outline"
                disabled={hasDispute.length !== 0}
                onClick={() => setCancelContract(true)}
                className="w-full rounded-sm border-red-500 text-red-500"
              >
                Cancel Contract
              </Button>
            </>
          ) : (
            <div className="mb-5 space-y-4">
              <Button disabled={!!isReview} onClick={() => setReviewSubmitModal(true)} className="w-full">
                Write Review
              </Button>
            </div>
          )}
          {/* Profile Card */}
          <div className="h-fit rounded-lg border p-4">
            <div className="flex items-center gap-2">
              <div className="relative mb-3 size-10 sm:size-12">
                <Avatar className="border-border size-10 border sm:size-12">
                  <AvatarImage
                    src={buildImagePath(userWithSellerInfo?.avatarUrl)}
                    alt={userWithSellerInfo?.name ? userWithSellerInfo.name : ''}
                  />
                  <AvatarFallback className="bg-primary/10 text-primary text-lg">
                    {userWithSellerInfo?.name ? userWithSellerInfo.name?.charAt?.(0).toUpperCase() : ''}
                  </AvatarFallback>
                </Avatar>
              </div>
              <div>
                <h3 className="font-medium">{userWithSellerInfo.name}</h3>
                <p className="mb-4 text-sm text-gray-600">{userWithSellerInfo.bio}</p>
              </div>
            </div>
            {role === 'buyer' ? (
              <div className="flex items-center justify-center">
                <Link
                  href={buyerRoutes.profileView(userWithSellerInfo.id || '')}
                  className="flex items-center justify-center text-sm font-medium text-blue-500 underline"
                >
                  Go to profile <Undo2 className="ml-1 h-4 w-4 rotate-180" />
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <span className="text-gray-600">Payment Verified:</span>
                  <span className={`font-medium ${userWithSellerInfo.paymentVerified ? 'text-emerald-500' : 'text-red-500'}`}>
                    {userWithSellerInfo.paymentVerified ? (
                      <BadgeCheck className="fill-primary text-white" />
                    ) : (
                      <BadgeCheck className="fill-gray-400 text-white" />
                    )}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-gray-600">Total Spent:</span>
                  <span className="font-medium">NPR {userWithSellerInfo.totalSpent}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-gray-600">Completed Projects:</span>
                  <span className="font-medium">{userWithSellerInfo.completedProjects}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-gray-600">Ongoing Projects:</span>
                  <span className="font-medium">{userWithSellerInfo.ongoingProjectsCount}</span>
                </div>
              </div>
            )}
          </div>

          {/* Vat Documents (Project Based) */}
          {paymentType !== 'milestoneBased' && (
            <div className="mt-4">
              {bill?.apprByBuyer && vatRequired && !cashPayment && (
                <SellerVatDocuments paymentType={paymentType} id={contractId} vatDocAdminApproval={vatDocAdminApproval} />
              )}
            </div>
          )}
        </div>
      </div>
      {/*  modal start */}
      <CancelContract contractId={contractId} cancelContract={cancelContract} setCancelContract={setCancelContract} status={'withdrawn'} />
      <EditContract
        open={editContract}
        setOpen={setEditContract}
        projectPaymentType={paymentType}
        //@ts-ignore
        amount={
          paymentType === 'milestoneBased'
            ? milestoneClone?.map((i, index) => ({
                id: index,
                title: i.title,
                date: i.date,
                amount: i.amount
              })) || []
            : totalAmount || ''
        }
        projectId={contractId}
        sellerId={userWithSellerInfo.id}
        vatRequiredOption={vatRequired}
        proposedDeadline={deadline}
      />
      <DisputeMOdal
        disputeModal={disputeModal}
        setDisputeModal={setDisputeModal}
        contractId={contractId}
        milestoneId={currentMilestone?.id}
      />

      <ReviewSubmit open={reviewSubmitModal} setOpen={setReviewSubmitModal} toId={toId} projectId={projectId} contractId={contractId} />
      <Dialog open={isConfirmOpen} onOpenChange={setIsConfirmOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm Payment Request</DialogTitle>
            <DialogDescription className="mt-2">
              Are you sure you want to confirm payment for <span className="font-bold text-black">{title}</span>? Please make sure the
              project is fully completed before confirming. This action will notify the client that the project is finished and ready for
              payment.
            </DialogDescription>
          </DialogHeader>
          <div className="flex items-center justify-end gap-2 pt-4">
            <Button variant="outline" onClick={() => setIsConfirmOpen(false)}>
              Cancel
            </Button>
            <Button onClick={() => releasePayment(bill?.id as string)} disabled={billLoading} isLoading={billLoading}>
              Confirm Request
            </Button>
          </div>
        </DialogContent>
      </Dialog>
      {/*======================== milestone payment release modal ====================*/}
      <Dialog
        open={milestoneConfirmPaymentModal.status}
        onOpenChange={data => setMilestoneConfirmPaymentModal({ ...milestoneConfirmPaymentModal, status: data })}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm Payment Request</DialogTitle>
            <DialogDescription>
              Are you sure you want to confirm payment for the milestone{' '}
              <span className="font-bold text-black">{milestoneConfirmPaymentModal.title}</span>? This will notify the seller that you have
              approved this milestone payment.
            </DialogDescription>
          </DialogHeader>
          <div className="flex items-center justify-end gap-2">
            <Button variant="outline" onClick={() => setMilestoneConfirmPaymentModal({ ...milestoneConfirmPaymentModal, status: false })}>
              Cancel
            </Button>
            <Button onClick={() => releasePayment(milestoneConfirmPaymentModal.billId)} disabled={billLoading} isLoading={billLoading}>
              Confirm Release payment
            </Button>
          </div>
        </DialogContent>
      </Dialog>
      {/*  modal end */}
      <RequestDeadlineExtensionModal
        open={extensionModalOpen}
        setOpen={setExtensionModalOpen}
        data={deadlineExtendRequests?.find(item => item.status === 'pending')}
        projectTitle={title}
        previousDeadline={deadline}
        status={status}
      />
      <RequestMilestoneDeadlineExtensionModal
        open={milestoneExtensionModalOpen}
        setOpen={setMilestoneExtensionModalOpen}
        data={selectedExtensionRequest}
        projectTitle={title}
        status={status}
      />
    </div>
  )
}

// Status badge component for consistent styling
type StatusBadgeProps = {
  children: React.ReactNode
  variant: 'blue' | 'yellow' | 'green'
}

const StatusBadge = ({ children, variant }: StatusBadgeProps) => {
  const variantStyles = {
    blue: 'bg-blue-100 text-blue-700',
    yellow: 'bg-yellow-100 text-yellow-700',
    green: 'bg-emerald-100 text-emerald-700'
  }

  return (
    <span className={`inline-flex items-center rounded px-2.5 py-1 text-xs font-medium ${variantStyles[variant] || variantStyles.blue}`}>
      {children}
    </span>
  )
}
