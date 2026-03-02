'use client'
import DeleteConfirmationDialog from '@/components/shared/delete-certificate-dialog'
import LocationComponent from '@/components/shared/LocationComponent'
import RejectionReason from '@/components/shared/RejectionReason'
import { Badge } from '@/components/ui/badge'
import { useAppSelector } from '@/hooks/use-store'
import { useProjectActions } from '@/lib/jobPostViewFunction'
import { formatCurrency, formatRangeCurrency } from '@/lib/utils'
import { useDeleteProjectMutation } from '@/store/features/project/projectApi'
import { CheckCircle2, Lightbulb, MapPin, PencilRuler, Trash2 } from 'lucide-react'
import { useState } from 'react'
import toast from 'react-hot-toast'
import CompleteProjectModal from '../../job-post/_components/complete-project-modal'

export default function ViewPost({ data }: any) {
  const { handleActionClick, handleDelete, confirmDelete, isDeleteDialogOpen, setIsDeleteDialogOpen } = useProjectActions()
  const [deletePost] = useDeleteProjectMutation()
  const { user } = useAppSelector(state => state.auth)
  const [openCompleteProjectModal, setOpenCompleteProjectModal] = useState(false)

  if (!data) return null

  const {
    id,
    title,
    description,
    fixedAmount,
    duration,
    city,
    country,
    expertise,
    category,
    subCategories,
    createdAt,
    minAmount,
    maxAmount,
    paymentType,
    status,
    connections,
    denied_reason,
    denied_reason_type
  } = data
  const expertLabels = [
    { value: 'entry', label: 'Entry' },
    { value: 'intermediate', label: 'Intermediate' },
    { value: 'expert', label: 'Expert' }
  ]
  const expertiseLabel = expertLabels.find(item => item.value === expertise)?.label || 'Beginner'

  const formattedPostedTime = new Date(createdAt).toLocaleDateString() // Or use timeago.js for '2 min ago'
  // handlers:
  const handlePublish = () => {
    toast.error('Please Verify Your account first')
    // router.push('/buyer/settings?active=profile-verification')
  }

  return (
    <div className="my-10 min-h-screen">
      <div className="">
        {/* Main Content */}
        <div className="flex flex-col gap-8 lg:flex-row">
          {/* Left Column - Job Details */}
          <div className="w-full lg:w-2/3">
            {denied_reason_type && ['denied'].includes(status) && (
              <>
                <RejectionReason denied_reason={denied_reason} denied_reason_type={denied_reason_type} showType={'user'} />
                <br />
              </>
            )}
            <div>
              <h1 className="mb-2 text-2xl font-semibold text-gray-800">{title}</h1>
              <div className="mb-6 flex flex-wrap items-center text-[12px] text-[#A1A1AA] min-[350]:text-sm">
                <span>Posted {formattedPostedTime}</span>
                <span className="mx-2">•</span>
                <span className="flex items-center">
                  <MapPin className="mr-1 h-4 w-4 shrink-0" />{' '}
                  <span className="leading-none">{`${city && `${city} , `} ${country}` || ''}</span>
                </span>
              </div>

              {/* Brief Section */}
              <div className="mb-6">
                <h2 className="mb-3 text-lg font-medium text-gray-800">Brief</h2>
                <p className="wrap-break-word whitespace-pre-line text-gray-600">{description}</p>
              </div>

              {/* Project Type */}
              <div className="mb-6 hidden">
                <span className="font-medium text-gray-800">Project type:</span>
                <span className="text-gray-600">{paymentType === 'fixed' ? 'Fixed Price' : 'Range'}</span>
              </div>

              {/* Skills and Expertise */}
              <div>
                <h2 className="mb-3 text-lg font-medium text-gray-800">Skills and Expertise</h2>
                <div className="flex flex-wrap gap-2">
                  {category?.name && <Badge className="text-primary bg-white hover:bg-teal-200">{category?.name}</Badge>}
                  {subCategories?.length > 0 ? (
                    subCategories.map((sub: any) => (
                      <Badge key={sub.id} className="text-primary bg-white hover:bg-teal-200">
                        {sub.name}
                      </Badge>
                    ))
                  ) : (
                    <span className="text-sm text-gray-500">No subcategories listed</span>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Right Column - Job Summary */}
          <div className="@container w-full lg:w-1/3">
            <div className="rounded-lg bg-white p-2 shadow-sm sm:p-6">
              {/* button edit delete published */}

              {!['deleted', 'pending_verification'].includes(status!) && (
                <>
                  {connections?.length === 0 ? (
                    <div className="mb-6 flex flex-col gap-2 border-b pb-6 @sm:flex-row @sm:flex-wrap">
                      <div
                        className="flex w-full cursor-pointer items-center justify-center gap-1 rounded-md border bg-gray-100 py-1"
                        onClick={e => handleActionClick(e, 'edit', id)}
                      >
                        <PencilRuler className="mr-2 h-4 w-4 text-blue-500" />
                        Edit
                      </div>
                      {status === 'draft' ? (
                        !user?.verified ? (
                          <div
                            className="flex w-full cursor-pointer items-center justify-center gap-1 rounded-md border bg-gray-100 py-1"
                            onClick={handlePublish}
                          >
                            <Lightbulb className="mr-2 h-4 w-4 text-green-500" />
                            Publish
                          </div>
                        ) : (
                          <div
                            className="flex w-full cursor-pointer items-center justify-center gap-1 rounded-md border bg-gray-100 py-1"
                            onClick={e => handleActionClick(e, 'publish', id)}
                          >
                            <Lightbulb className="mr-2 h-4 w-4 text-green-500" />
                            Publish
                          </div>
                        )
                      ) : (
                        <div
                          className="flex w-full cursor-pointer items-center justify-center gap-1 rounded-md border bg-gray-100 py-1"
                          onClick={e => handleActionClick(e, 'draft', id)}
                        >
                          <Lightbulb className="mr-2 h-4 w-4 text-yellow-500" />
                          Draft
                        </div>
                      )}
                      <div
                        className="flex w-full cursor-pointer items-center justify-center gap-1 rounded-md border bg-gray-100 py-1"
                        onClick={handleDelete}
                      >
                        <Trash2 className="mr-2 h-4 w-4 text-red-500" />
                        Delete
                      </div>
                    </div>
                  ) : (
                    <div className="mb-6 flex flex-col gap-2 border-b pb-6 @sm:flex-row @sm:flex-wrap">
                      <div
                        className="flex grow cursor-pointer items-center justify-center gap-1 rounded-md border border-gray-200 bg-green-50 px-5 py-1 font-medium text-green-700 transition-colors duration-200 hover:bg-green-100 hover:text-green-800 active:bg-green-200"
                        onClick={() => setOpenCompleteProjectModal(true)}
                      >
                        <CheckCircle2 className="size-4 shrink-0" />
                        <span>Close Project</span>
                      </div>
                    </div>
                  )}
                </>
              )}

              <div className="mb-6 border-b pb-6">
                <p className="text-right text-2xl font-bold text-teal-600">
                  {paymentType === 'fixed'
                    ? formatCurrency(Number(fixedAmount))
                    : formatRangeCurrency(Number(minAmount), Number(maxAmount))}
                </p>
                <p className="text-right text-sm text-gray-500">Estimated Price</p>
              </div>

              {/* Duration */}
              <div className="mb-6 border-b pb-6">
                <p className="text-right text-2xl font-bold text-teal-600 capitalize">{expertiseLabel}</p>
                <p className="text-right text-sm text-gray-500">Expertise</p>
              </div>

              {/* Location */}
              <div>
                <p className="flex items-center justify-end text-right text-teal-600">
                  <MapPin className="mr-1 h-5 w-5" />
                  {/* <span className="text-lg font-medium">
                    {city}, {country}
                  </span> */}
                  <LocationComponent city={city} country={country} type="jobPost_details" />
                </p>
                <p className="text-right text-sm text-gray-500">Location</p>
              </div>
            </div>
          </div>
        </div>
      </div>
      <DeleteConfirmationDialog
        isOpen={isDeleteDialogOpen}
        heading="Job Post"
        onClose={() => setIsDeleteDialogOpen(false)}
        successMassage="Job post deleted successfully"
        errorMassage="Failed to delete Job post"
        id={id}
        deleteMutation={deletePost}
        route={`/buyer/job-post?t=all-job`}
        title={title}
      />
      {/* Complete Project Modal */}
      <CompleteProjectModal projectId={id} isOpen={openCompleteProjectModal} onClose={() => setOpenCompleteProjectModal(false)} />{' '}
    </div>
  )
}
