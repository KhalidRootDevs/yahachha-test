'use client'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { format } from 'date-fns'
import { BadgeCheck, CalendarIcon, MapPinIcon, StarIcon, User, Wallet } from 'lucide-react'
import { useEffect, useState } from 'react'

// Import the EditProposalModal component
import { cn, formatCurrency, formatRangeCurrency, round } from '@/lib/utils'

import DeleteConfirmationDialog from '@/components/shared/delete-certificate-dialog'
import { useDeleteProposalMutation } from '@/store/features/proposal/projectProposalApi'
import { useGetSettingsPublicQuery } from '@/store/features/settings/settingsApi'
import { Milestone } from '@/types'
import toast from 'react-hot-toast'
import EditProposalModal from './EditProposalModal'

// Update the component to handle the new data structure
export default function ProposalDetails({ contactDetails }: any) {
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [showFullDescription, setShowFullDescription] = useState(false)
  const [deleteProposal] = useDeleteProposalMutation()
  const { data: settingData, isLoading } = useGetSettingsPublicQuery({})
  const projectDetails = contactDetails?.connection?.project || {
    title: '',
    description: '',
    fixedAmount: '0',
    minAmount: '0',
    maxAmount: '0',
    duration: 0,
    expertise: '',
    city: '',
    country: ''
  }

  const [paymentType, setPaymentType] = useState<'projectBased' | 'hourly' | 'milestoneBased'>(
    contactDetails?.paymentType || 'projectBased'
  )
  const [hourlyRate, setHourlyRate] = useState(
    paymentType === 'hourly' ? Number(contactDetails?.amount || projectDetails.maxAmount || 0) : 0
  )

  const [fixedPrice, setFixedPrice] = useState(
    paymentType === 'projectBased' ? Number(contactDetails?.amount || projectDetails?.fixedAmount || 0) : 0
  )

  useEffect(() => {
    if (contactDetails?.paymentType) {
      setPaymentType(contactDetails.paymentType)
    }
    if (contactDetails?.amount) {
      if (contactDetails.paymentType === 'hourly') {
        setHourlyRate(Number(contactDetails.amount))
        setFixedPrice(0)
      } else if (contactDetails.paymentType === 'projectBased') {
        setFixedPrice(Number(contactDetails.amount))
        setHourlyRate(0)
      } else if (contactDetails.paymentType === 'milestoneBased') {
        setmilestoneBaseds(contactDetails.milestones || [])
        setFixedPrice(0)
        setHourlyRate(0)
      }
    }
  }, [setFixedPrice, setHourlyRate, setPaymentType, contactDetails])

  const [milestoneBaseds, setmilestoneBaseds] = useState<Milestone[]>(
    contactDetails?.milestones && contactDetails.milestones.length > 0
      ? contactDetails.milestones
      : [
          { description: 'milestoneBased 1', date: undefined, amount: 0 },
          { description: 'milestoneBased 2', date: undefined, amount: 0 },
          { description: 'milestoneBased 3', date: undefined, amount: 0 }
        ]
  )
  if (!contactDetails) {
    return (
      <div>
        <div className="min-h-screen py-10 text-center">
          <h2 className="text-xl font-semibold text-gray-700">No Proposal Available</h2>
          <p className="text-gray-500">You have not submitted any proposal for this project yet.</p>
        </div>
      </div>
    )
  }

  // Get project details from the connection

  // Initialize state based on the payment type

  const categoriesAndSubCategories = []
  if (contactDetails?.connection?.project?.category?.name) {
    categoriesAndSubCategories?.push(contactDetails?.connection?.project?.category?.name)
  }

  if (contactDetails?.connection?.project?.subCategories.length > 0) {
    categoriesAndSubCategories.push(
      ...contactDetails?.connection?.project?.subCategories.map((subCategoray: { name: string; id: string }) => subCategoray.name)
    )
  }

  const handleSaveProposal = (updatedData: any) => {
    // Here you would dispatch an action to update the proposal
    if (!updatedData) {
      toast.error('No updated data provided')
      return
    }
    // Update local state based on the payment type
    setPaymentType(updatedData.paymentType)

    if (updatedData.paymentType === 'projectBased') {
      setFixedPrice(Number(updatedData.fixedAmount))
      setHourlyRate(0)
      setmilestoneBaseds(milestoneBaseds.map(m => ({ ...m, amount: 0 })))
    } else if (updatedData.paymentType === 'hourly') {
      setHourlyRate(Number(updatedData.rate))
      setFixedPrice(0)
      setmilestoneBaseds(milestoneBaseds.map(m => ({ ...m, amount: 0 })))
    } else if (updatedData.paymentType === 'milestoneBased') {
      setmilestoneBaseds(updatedData.milestones)
      setFixedPrice(0)
      setHourlyRate(0)
    }

    setIsEditModalOpen(false)
  }

  const calculateServiceFee = (amount: number) => {
    if (settingData?.platformFee) {
      return amount * (round(settingData?.platformFee) / 100)
    } else {
      return (amount * 0.1) / 100 // Default to 10% if platform fee is not set
    }
  }

  // Get buyer details from the connection
  const buyerDetails = contactDetails?.connection?.buyer || {
    paymentVerified: false,
    totalSpent: '0',
    completedProjects: 0,
    user: {
      name: 'Unknown Client',
      avatar: '',
      email: '',
      rating: 0,
      createdAt: new Date().toISOString()
    }
  }

  return (
    <div className="p-4">
      <div className="my-5 flex flex-col gap-6 md:flex-row">
        <div className="flex-1 space-y-6">
          <div className="overflow-hidden rounded-lg border">
            <div className="max-w-4xl space-y-4 p-6">
              <h2 className="text-xl font-semibold">Job Details</h2>
              <h1 className="text-2xl font-bold">{projectDetails?.title || 'Project Title'}</h1>
              <p className="mb-4 whitespace-pre-line text-gray-600">
                {projectDetails?.description.length > 300 && !showFullDescription
                  ? `${projectDetails.description.slice(0, 300)}...`
                  : projectDetails.description || 'No description available'}
              </p>
              {projectDetails?.description.length > 300 && (
                <button
                  onClick={() => setShowFullDescription(!showFullDescription)}
                  className="flex items-center gap-1 text-sm font-medium text-blue-500 underline"
                >
                  {showFullDescription ? 'Show Less' : 'View Details'}
                </button>
              )}
            </div>

            <div className="border-t p-6">
              <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                <div className="space-y-1">
                  <span className="text-primary text-2xl font-bold">
                    {contactDetails?.connection?.project?.paymentType === 'hourly'
                      ? formatRangeCurrency(
                          Number(contactDetails.connection.project.minAmount),
                          Number(contactDetails.connection.project.maxAmount)
                        )
                      : formatCurrency(Number(contactDetails?.connection?.project?.fixedAmount))}
                  </span>
                  <p className="text-sm text-gray-500">Estimated Price</p>
                </div>
                <div className="space-y-1">
                  <span className="text-lg font-medium text-gray-800 capitalize">{projectDetails?.expertise || 'mid'}</span>
                  <p className="text-sm text-gray-500">Expertise</p>
                </div>
                <div className="space-y-1 text-center">
                  <span className="text-lg font-medium text-gray-800">
                    {[projectDetails.city, projectDetails.country].filter(item => !!item).join(', ')}
                  </span>
                  <p className="text-sm text-gray-500">Location</p>
                </div>
              </div>
            </div>

            <div className="border-t p-6">
              <h3 className="mb-4 font-semibold">Category</h3>
              <div className="flex flex-wrap gap-2">
                {categoriesAndSubCategories.map((item: any) => (
                  <Badge key={item} variant="outline" className="border-primary text-primary bg-white hover:bg-teal-50">
                    {item}
                  </Badge>
                ))}
              </div>
            </div>
          </div>

          <div className="overflow-hidden rounded-lg border">
            <div className="p-6">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-xl font-semibold">Your Proposed Terms</h2>
              </div>

              {paymentType === 'hourly' && (
                <>
                  <div className="mb-4 border-b pb-4">
                    <h3 className="mb-2 font-medium">Hourly Rate</h3>
                    <div className="flex items-center justify-between">
                      <p className="text-sm text-gray-600">Total rate client will see on your proposal</p>
                      <div className="flex items-center gap-2">
                        <div className="relative">
                          <h2>NPR</h2>
                        </div>
                        <span className="font-medium">{contactDetails?.amount?.toLocaleString()}</span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h3 className="mb-2 font-medium">You will receive</h3>
                    <div className="flex items-center justify-between">
                      <p className="text-sm text-gray-600">The estimated amount you'll receive after service fees</p>
                      <div className="flex items-center gap-2">
                        <div className="relative">
                          <h2>NPR</h2>
                        </div>
                        <span className="font-medium">
                          {(contactDetails?.amount - calculateServiceFee(contactDetails?.amount)).toLocaleString()}
                        </span>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {paymentType === 'milestoneBased' && (
                <div>
                  <h3 className="mb-4 font-medium">Milestones</h3>
                  <div className="space-y-4">
                    {milestoneBaseds?.map((milestoneBased, index) => (
                      <div key={index} className="grid grid-cols-1 gap-4 rounded-md border p-2 sm:grid-cols-12">
                        <div className="sm:col-span-5">
                          <Input value={milestoneBased.title} readOnly />
                        </div>
                        <div className="sm:col-span-3">
                          <Button variant="outline" className="w-full justify-start text-left font-normal" disabled>
                            <CalendarIcon className="mr-2 h-4 w-4" />
                            {milestoneBased.date ? format(new Date(milestoneBased.date.toString().replace('Z', '')), 'PPP') : 'Date'}
                          </Button>
                        </div>
                        <div className="flex items-center gap-2 sm:col-span-4">
                          <h2 className="whitespace-nowrap">NPR</h2>
                          <Input type="number" value={milestoneBased.amount} className="flex-1" readOnly />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {paymentType === 'projectBased' && (
                <div className="space-y-4">
                  <div>
                    <h3 className="mb-2 font-medium">Fixed Price</h3>
                    <div className="flex items-center justify-between">
                      <p className="text-sm text-gray-600">Total fixed price for the project</p>
                      <div className="flex items-center gap-2">
                        <div className="relative">
                          <h2>NPR</h2>
                        </div>
                        <span className="font-medium">{fixedPrice.toLocaleString()}</span>
                      </div>
                    </div>
                  </div>
                  <div>
                    <h3 className="mb-2 font-medium">Submission Date</h3>
                    <div className="flex items-center justify-between">
                      <p className="text-sm text-gray-600">Final submission date for the project</p>
                      <p>
                        {contactDetails?.deadline
                          ? format(new Date(contactDetails?.deadline.toString().replace('Z', '')), 'PPP')
                          : 'Not specified'}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="overflow-hidden rounded-lg border">
            <div className="p-6">
              <h2 className="mb-4 text-xl font-semibold">Cover Letter</h2>
              <p className="mb-4 whitespace-pre-line text-gray-600">{contactDetails?.message}</p>
            </div>
          </div>
        </div>

        <div className="w-full space-y-4 md:w-80">
          <Button disabled={contactDetails.status === 'accepted'} className="w-full" onClick={() => setIsEditModalOpen(true)}>
            Edit Proposal
          </Button>
          <Button
            disabled={contactDetails.status === 'accepted'}
            onClick={() => setIsDeleteDialogOpen(true)}
            variant="outline"
            className="w-full border-red-700 text-red-700 hover:bg-red-700"
          >
            Delete Proposal
          </Button>

          <div className="space-y-6 rounded-lg border p-6">
            <h3 className="font-semibold">About the Client</h3>

            <div className="space-y-4">
              {/* Payment Verification */}
              <div className="flex items-center gap-3">
                <BadgeCheck size={20} className={cn('shrink-0 text-gray-400', buyerDetails?.paymentVerified && 'text-primary')} />
                <span className="text-gray-700">Payment {buyerDetails?.paymentVerified ? 'verified' : 'not verified'}</span>
              </div>

              {/* Reviews */}
              <div className="flex items-center gap-3">
                <StarIcon size={20} className="shrink-0 text-yellow-400" />
                <div>
                  <span className="text-gray-700">{buyerDetails?.user?.rating_buyer || 0} reviews</span>
                  <div className="flex">
                    {[1, 2, 3, 4, 5].map(star => (
                      <StarIcon
                        key={star}
                        size={14}
                        className={`${star <= (buyerDetails?.user?.rating_buyer || 0) ? 'fill-yellow-400 text-yellow-400' : 'fill-gray-200 text-gray-200'}`}
                      />
                    ))}
                  </div>
                </div>
              </div>

              {/* Location */}
              <div className="flex items-center gap-3">
                <MapPinIcon size={20} className="shrink-0 text-gray-500" />
                <span className="text-gray-700">{[projectDetails.city, projectDetails.country].filter(item => !!item).join(', ')}</span>
              </div>

              {/* Member Since */}
              <div className="flex items-center gap-3">
                <User size={20} className="shrink-0 text-gray-500" />
                <span className="text-gray-700">
                  Member since{' '}
                  {buyerDetails?.user?.createdAt
                    ? new Date(buyerDetails?.user?.createdAt).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric'
                      })
                    : 'Unknown'}
                </span>
              </div>

              {/* Total Spend */}
              <div className="flex items-center gap-3">
                <Wallet size={20} className="shrink-0 text-gray-500" />
                <div>
                  <span className="text-gray-700">{formatCurrency(buyerDetails?.totalSpent)} Total spend</span>
                  <p className="text-sm text-gray-500">{buyerDetails?.completedProjects || 0} completed projects</p>
                </div>
              </div>
            </div>

            {/* <div>
              <p className="text-gray-600">
                Share the job link{' '}
                <Link href="#" className="text-blue-600">
                  copy link
                </Link>
              </p>
            </div> */}
          </div>
        </div>
      </div>

      {/* Edit Proposal Modal */}
      <EditProposalModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        onSave={handleSaveProposal}
        id={contactDetails?.id}
        initialData={{
          paymentType: contactDetails?.paymentType || 'fixed',
          fixedAmount: contactDetails?.paymentType === 'projectBased' ? contactDetails?.amount : '0',
          minAmount: contactDetails?.paymentType === 'hourly' ? contactDetails?.amount : 0,
          maxAmount: contactDetails?.paymentType === 'hourly' ? contactDetails?.amount : 0,
          milestones: contactDetails?.milestones,
          message: contactDetails?.message || '',
          deadline: contactDetails?.deadline
        }}
      />
      <DeleteConfirmationDialog
        isOpen={isDeleteDialogOpen}
        heading="Proposal"
        route="/seller/profile?t=workHistory&ac=proposals"
        onClose={() => setIsDeleteDialogOpen(false)}
        successMassage="Proposal deleted successfully"
        errorMassage="Failed to delete Proposal"
        id={contactDetails?.id}
        deleteMutation={deleteProposal}
        title={projectDetails?.title}
      />
    </div>
  )
}
