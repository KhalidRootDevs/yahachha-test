'use client'

import CustomModal from '@/components/custom/CustomModal'
import { Icons } from '@/components/custom/icons'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { formatCurrency } from '@/lib/utils'
import { sellerRoutes } from '@/routes/routes'
import { useStatusUpdateContractMutation } from '@/store/features/contract/contractApi'
import { AlertCircle, BadgeCheck, Briefcase, Calendar, MapPin, StarIcon, Users } from 'lucide-react'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import toast from 'react-hot-toast'

interface ClientDetailsProps {
  buyerInfo: {
    id: string
    paymentVerified: boolean
    rating: number
    totalSpent: string
    completedProjects: number
    accountBalance: string
    ongoingProjectsCount: number
    userId: string
    visible: boolean
    createdAt: string
    user: {
      rating_buyer: number
      address: {
        city: string
        country: string
      }
    }
  }
  contractId?: string
  paymentType?: string
  status: 'rejected' | 'withdrawn' | 'active' | 'pending'
  agreedVatInvoice?: boolean
  vatRequired?: boolean
}

export default function ClientDetails({ buyerInfo, contractId, paymentType, status, vatRequired }: ClientDetailsProps) {
  const [isLoading, setIsLoading] = useState({
    decline: false,
    start: false
  })
  const [cancelProject, setCancelProject] = useState(false)

  const [acceptContactModal, setAcceptContactModal] = useState(false)
  const [agreedVatInvoice, setAgreedVatInvoice] = useState<boolean>(false)
  const [statusUpdateContract] = useStatusUpdateContractMutation()
  const router = useRouter()
  // Format date to readable format
  const formatDate = (dateString: string) => {
    if (!dateString) return 'N/A'
    const date = new Date(dateString)
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    }).format(date)
  }

  // Handle copy link
  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href)
    // You could add a toast notification here
  }

  // start project function
  const startProject = () => {
    setIsLoading({ ...isLoading, start: true })
    statusUpdateContract({ id: contractId, status: 'accepted' })
      .unwrap()
      .then(() => {
        setIsLoading({ ...isLoading, start: false })
        setAcceptContactModal(false)
        toast.success('Project started successfully')
        router.push('/seller/profile?t=workHistory&ac=inprogress')
      })
      .catch(() => {
        setAcceptContactModal(false)
        setIsLoading({ ...isLoading, start: false })
        toast.error('Something went wrong! Please try again later')
      })
  }
  // Decline project function
  const declineProject = () => {
    setIsLoading({ ...isLoading, decline: true })
    statusUpdateContract({ id: contractId, status: 'rejected' })
      .unwrap()
      .then(() => {
        setIsLoading({ ...isLoading, decline: false })
        toast.success('Project declined successfully')
        router.push(sellerRoutes.profileInfo())
        setCancelProject(false)
      })
      .catch(() => {
        setIsLoading({ ...isLoading, decline: false })
        toast.error('Something went wrong! Please try again later')
      })
  }
  const updateStatus = status === 'rejected' || status === 'withdrawn'
  const ApproveAndDeclineCheckDisabled = (status !== 'pending' && status !== 'active') || status == 'active'
  return (
    <>
      <Card className="w-full overflow-hidden border bg-white shadow-sm">
        <CardHeader className="bg-gray-50 pb-4">
          <div className="space-y-3">
            {/* {paymentType !== 'milestoneBased' ? ( */}
            {status === 'withdrawn' && (
              <div className="mb-4 w-full rounded-md bg-red-50 p-2 text-center text-red-700">
                This project has been cancelled by the buyer. If you have questions or need assistance, please{' '}
                <a href="/contact-us" className="font-semibold text-blue-600 underline hover:text-blue-800">
                  contact support
                </a>
                .
              </div>
            )}
            {status === 'rejected' ? (
              <div className="rounded-md bg-red-300 px-1 py-4 text-center font-semibold text-red-600">You have declined this project.</div>
            ) : (
              status !== 'withdrawn' && (
                <Button
                  // onClick={startProject}
                  onClick={() => {
                    setAcceptContactModal(true)
                  }}
                  isLoading={isLoading.start}
                  disabled={isLoading.start || updateStatus || ApproveAndDeclineCheckDisabled}
                  className="bg-primary hover:bg-primary/90 w-full py-6 text-white"
                >
                  {ApproveAndDeclineCheckDisabled ? 'Contract Started' : 'Accept Contract'}
                </Button>
              )
            )}

            {status !== 'withdrawn' && !ApproveAndDeclineCheckDisabled && (
              <Button
                isLoading={isLoading.decline}
                onClick={() => setCancelProject(true)}
                disabled={isLoading.decline || updateStatus || ApproveAndDeclineCheckDisabled}
                variant="destructive"
                className="w-full py-6"
              >
                Decline
              </Button>
            )}
          </div>
        </CardHeader>

        <CardContent className="p-6">
          <h2 className="mb-4 text-lg font-semibold text-gray-800">About the Client</h2>

          <div className="space-y-4">
            {/* Verification & Rating */}
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-2">
                {buyerInfo?.paymentVerified ? (
                  <BadgeCheck size={18} className="shrink-0 text-green-600" />
                ) : (
                  <BadgeCheck size={18} className="shrink-0 text-red-600" />
                )}
                <span className="font-medium text-gray-700">
                  {buyerInfo?.paymentVerified ? 'Payment Verified' : 'Payment Not Verified'}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <div>
                  <p className="mb-2">{buyerInfo?.user?.rating_buyer || 0} reviews</p>
                  <div className="flex">
                    {[1, 2, 3, 4, 5].map(star => (
                      <StarIcon
                        key={star}
                        className={`h-5 w-5 ${star <= (buyerInfo?.user?.rating_buyer || 0) ? 'fill-yellow-400 text-yellow-400' : 'fill-gray-200 text-gray-200'}`}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <Separator />

            {/* Client Stats */}
            <div className="grid grid-cols-1 gap-3">
              <div className="flex items-center gap-2">
                <MapPin size={16} className="shrink-0 text-gray-500" />
                <span className="text-sm text-gray-700">
                  {' '}
                  {buyerInfo?.user?.address?.city && `${buyerInfo?.user?.address?.city}, `}
                  {buyerInfo?.user?.address?.country && `${buyerInfo?.user?.address?.country}`}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <Calendar size={16} className="shrink-0 text-gray-500" />
                <span className="text-sm text-gray-700">Member since {formatDate(buyerInfo?.createdAt)}</span>
              </div>

              <div className="flex items-center gap-2">
                <Briefcase size={16} className="shrink-0 text-gray-500" />
                <span className="text-sm text-gray-700">{buyerInfo?.completedProjects} Jobs Completed</span>
              </div>

              <div className="flex items-center gap-2">
                <Icons.cash size={16} className="shrink-0 text-gray-500" />
                <span className="text-sm text-gray-700">{formatCurrency(Number(buyerInfo?.totalSpent) || 0)} Total spent</span>
              </div>

              <div className="flex items-center gap-2">
                <Users size={16} className="shrink-0 text-gray-500" />
                <span className="text-sm text-gray-700">{buyerInfo?.ongoingProjectsCount} active</span>
              </div>
            </div>

            {/* <Separator /> */}

            {/* Share Link */}
            {/* <div className="flex items-center justify-between rounded-md bg-gray-50 p-3">
            <span className="text-sm font-medium text-gray-700">Share the job link</span>
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-primary hover:text-primary/80 flex items-center gap-1"
                    onClick={handleCopyLink}
                  >
                    <span className="underline">copy link</span>
                    <Copy size={14} />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Copy to clipboard</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div> */}
          </div>
        </CardContent>
      </Card>
      <CustomModal
        open={cancelProject}
        setOpen={() => setCancelProject(false)}
        className="mx-auto max-w-md rounded-lg bg-white p-6 text-start shadow-md"
        // title="Cancel Contract"
        // description="Are you sure you want to cancel this contract?"
      >
        <div>
          <div className="mb-4 text-gray-600">Are you sure you want to cancel this project? This action cannot be undone.</div>
          <div className="mt-3 flex items-center justify-end gap-1.5">
            <Button onClick={() => setCancelProject(false)} variant="ghost" className="text-gray-500 hover:text-white">
              No, Go Back
            </Button>
            <Button
              isLoading={isLoading.decline}
              disabled={isLoading.decline}
              onClick={declineProject}
              className="border bg-red-600 text-white hover:bg-red-700"
            >
              Yes, Cancel Contract
            </Button>
          </div>
        </div>
      </CustomModal>

      <CustomModal
        open={acceptContactModal}
        setOpen={() => setAcceptContactModal(false)}
        className="mx-auto max-w-md rounded-lg bg-white p-6 text-start shadow-md"
        // title="Cancel Contract"
        // description="Are you sure you want to cancel this contract?"
      >
        <div>
          <div className="mt-5 mb-4 text-gray-600">Are you sure you want to accept this project? This action cannot be undone.</div>
          {vatRequired && (
            <div className="mt-4 space-y-4">
              {/* Label */}
              <Label className="text-base font-medium">The buyer has requested a VAT invoice.</Label>

              {/* Warning */}
              <Alert variant="destructive" className="mt-2 border-red-500">
                <AlertCircle className="h-5 w-5" />
                <AlertTitle>Important Requirement</AlertTitle>
                <AlertDescription>You must provide a valid VAT invoice in order to receive the payment.</AlertDescription>
              </Alert>

              {/* Checkbox */}
              <div className="flex items-center space-x-2">
                <Checkbox
                  className="rounded"
                  id="vat-invoice"
                  checked={agreedVatInvoice}
                  onCheckedChange={checked => setAgreedVatInvoice(checked as boolean)}
                />
                <Label htmlFor="vat-invoice" className="cursor-pointer">
                  Yes, I will provide the VAT invoice
                </Label>
              </div>
            </div>
          )}

          <div className="mt-6 flex items-center justify-end gap-1.5">
            <Button
              isLoading={isLoading.decline}
              disabled={(vatRequired && !agreedVatInvoice) || isLoading.decline}
              onClick={() => {
                if (vatRequired && !agreedVatInvoice) {
                  setAcceptContactModal(false)
                } else if (vatRequired && agreedVatInvoice) {
                  startProject()
                } else {
                  startProject()
                }
              }}
              className="bg-primary hover:bg-primary/80 border text-white"
            >
              Yes, Accept Contract
            </Button>
            <Button onClick={() => setAcceptContactModal(false)} variant="ghost" className="hober:text-white text-gray-500">
              No, Go Back
            </Button>
          </div>
        </div>
      </CustomModal>
    </>
  )
}
