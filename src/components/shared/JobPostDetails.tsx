'use client'

import VerificationMessage from '@/app/(auth)/verification/VerificationMessage'
import { getSubscriptionAccess } from '@/app/subscriptionAccess'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { sellerRoutes } from '@/routes/routes'
import { RootState } from '@/store'
import { useGetSingleOtherJobQuery } from '@/store/features/otherJob/otherJobApi'
import { IUser } from '@/types'
import { BadgeCheck, BadgeMinus, BriefcaseBusiness, CalendarDays, MapPin, Star } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { useSelector } from 'react-redux'
import CustomModal from '../custom/CustomModal'
import BuyerResponseTimeSection from './BuyerResponseTimeSection'
import { DynamicPagination } from './DynamicPagination'
import JobNotFound from './JobNotFound'
import NoBidPointsModal from './NoBidPointsModal'
import { PostBiddingInsights } from './PostBiddingInsights'

type DetailSectionProps = {
  title: string
  value: string | number
  additionalClass?: string
}

type JobPostDetailsProps = {
  id?: string
  buyerId?: string
  title: string
  location: string
  postedTime: string
  brief?: string
  estimatedPrice: string | number
  expertise: string
  categoriesAndSubCategories: string[]
  isApplicant?: boolean
  proposalCount?: number
  invitationCount?: number
  hasInvitation?: boolean
  biddingShow?: boolean
  clientDetails?: {
    paymentVerified: boolean
    city: string
    country: string
    rating: number
    memberSince: string
    reviews: number
    openJobs: number
  }
}

const DetailSection: React.FC<DetailSectionProps> = ({ title, value, additionalClass = '' }) => (
  <div className={cn('h-auto w-full rounded-lg bg-gray-50 p-6 text-center lg:w-50', additionalClass)}>
    <p className="text-primary text-lg font-bold capitalize">{value}</p>
    <p className="text-sm text-gray-500">{title}</p>
  </div>
)

export default function JobPostDetails({
  title,
  id,
  buyerId,
  location,
  postedTime,
  brief,
  estimatedPrice,
  expertise,
  categoriesAndSubCategories,
  isApplicant,
  clientDetails,
  proposalCount,
  invitationCount,
  hasInvitation,
  biddingShow = false
}: JobPostDetailsProps) {
  const { user }: any = useSelector((state: RootState) => state?.auth)
  const router = useRouter()
  const [showFullDescription, setShowFullDescription] = useState(false)
  const [open, setOpen] = useState(false)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [page, setPage] = useState(1)
  const { data: singleOtherJob, isLoading: isLoadingSingleOtherJob } = useGetSingleOtherJobQuery(
    { id: buyerId || '', queries: { page } },
    { skip: !buyerId }
  )
  const expertLabels = [
    { value: 'entry', label: 'Entry' },
    { value: 'intermediate', label: 'Intermediate' },
    { value: 'expert', label: 'Expert' }
  ]
  const expertiseLabel = expertLabels.find(item => item.value === expertise)?.label || 'Beginner'

  if (!id) {
    return <JobNotFound />
  }
  const handelVerificationModal = (user: IUser) => {
    if (user?.connects <= 0) {
      setOpen(true)
    } else if (!user?.verified || !user?.user?.phoneVerified) {
      setIsModalOpen(true)
    }
  }
  const getSubscriptionInfo = getSubscriptionAccess()
  return (
    <div className="mb-16 grid grid-cols-12 flex-col gap-6 pt-2 lg:mb-0 lg:flex-row">
      <div className="col-span-full border-r border-gray-200 bg-white md:col-span-8">
        <div className="pb-4">
          <h1 className="text-xl font-semibold lg:text-2xl">{title}</h1>
          <p className="mt-2 flex items-center gap-2 text-sm text-gray-500">
            Posted {postedTime}
            <span className="flex items-center gap-1">
              <MapPin size={16} />
              {location}
            </span>
          </p>
          <div className="mb-4 text-gray-600" />
          {brief && (
            <div className="whitespace-pre-line">{brief.length > 300 && !showFullDescription ? `${brief.slice(0, 300)}...` : brief}</div>
          )}
        </div>

        {brief && brief.length > 300 && (
          <button
            onClick={() => setShowFullDescription(!showFullDescription)}
            className="mb-3 flex items-center gap-1 text-sm font-medium text-blue-500 underline"
          >
            {showFullDescription ? 'Show Less' : 'View Details'}
          </button>
        )}

        <div className="col-span-1 flex w-full flex-col items-center justify-center gap-4 px-2 pb-6 lg:flex-row">
          <DetailSection title="Estimated Price" value={estimatedPrice} />
          <DetailSection title="Location" value={location} />
          <DetailSection title="Expertise" value={expertiseLabel} />
        </div>

        <div className="w-full border-t">
          {/* <div className="flex flex-col items-center space-y-2 border-b py-8 md:items-start"> */}
          {/* <p className="text-base font-medium text-[#3F3F46]">
              Project Type : <span className="text-[#71717A]">Ongoing Project</span>
            </p> */}
          {/* {getSubscriptionInfo?.usageLimits.postNumberOfApplicants && (
              <>
                {proposalCount ? (
                  <p className="text-base font-medium text-[#3F3F46]">
                    Proposals: <span className="text-[#71717A]">{proposalCount}</span>
                  </p>
                ) : (
                  <></>
                )}
                {invitationCount ? (
                  <p className="text-base font-medium text-[#3F3F46]">
                    Invitations: <span className="text-[#71717A]">{invitationCount}</span>
                  </p>
                ) : (
                  <></>
                )}
              </>
            )} */}
          {/* </div> */}
          {(getSubscriptionInfo?.usageLimits.postNumberOfApplicants || getSubscriptionInfo?.features.buyerResponseTime) &&
          (proposalCount || invitationCount || getSubscriptionInfo?.features.buyerResponseTime) ? (
            <div className="mt-2 flex flex-col items-center space-y-4 rounded-lg bg-white p-2 sm:p-6 md:items-start">
              {proposalCount && proposalCount > 0 ? (
                <div className="flex items-center space-x-2">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    className="text-[#3F3F46]"
                  >
                    <path d="M12 2v20m10-10H2" strokeLinecap="round" strokeLinejoin="round" stroke-width="2"></path>
                  </svg>
                  <p className="text-xl font-semibold text-[#3F3F46]">
                    Proposals: <span className="text-[#4B5563]">{proposalCount}</span>
                  </p>
                </div>
              ) : (
                <></>
              )}
              {invitationCount && invitationCount > 0 ? (
                <div className="flex items-center space-x-2">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    className="text-[#3F3F46]"
                  >
                    <path d="M5 12h14m0 0l-5-5m5 5l-5 5" strokeLinecap="round" strokeLinejoin="round" stroke-width="2"></path>
                  </svg>
                  <p className="text-xl font-semibold text-[#3F3F46]">
                    Invitations: <span className="text-[#4B5563]">{invitationCount}</span>
                  </p>
                </div>
              ) : (
                <></>
              )}
              {/* New Section: Buyer Response Time */}
              {getSubscriptionInfo?.features.buyerResponseTime ? <BuyerResponseTimeSection buyerId={buyerId || ''} /> : <></>}
            </div>
          ) : (
            <></>
          )}
          {getSubscriptionInfo?.features.postBiddingInsights && biddingShow ? <PostBiddingInsights projectId={id} /> : <></>}

          <PostBiddingInsights projectId={id} />

          <div className="flex flex-col items-center border-b py-8 md:items-start">
            <p className="text-lg font-medium text-[#3F3F46]">Skills and Expertise</p>
            <div className="mt-4 flex flex-wrap justify-center gap-3 md:justify-start">
              {categoriesAndSubCategories.map((skill, index) => (
                <div key={index} className="rounded-sm bg-[#F7F7F7] px-2.5 py-0.5">
                  <p className="text-primary text-base font-semibold">{skill}</p>
                </div>
              ))}
            </div>
          </div>

          {/* <div className="flex flex-col items-center border-b py-8 md:items-start">
            <p className="text-lg font-medium text-[#3F3F46]">Client Recent History ({singleOtherJob?.totalDocs - 1 || 0})</p>
            <Link href="#">
              <p className="mt-4 text-base font-normal text-[#71717A] underline">Jobs in Process</p>
            </Link>
          </div> */}

          <div className="flex flex-col items-center border-b py-8 text-center md:items-start md:border-none md:text-left">
            {/* <p className="text-lg font-medium text-[#3F3F46]">Other open jobs by this client</p> */}
            <p className="text-lg font-medium text-[#3F3F46]">
              Client Recent History ({singleOtherJob?.totalDocs > 0 ? singleOtherJob?.totalDocs - 1 : singleOtherJob?.totalDocs || 0})
            </p>
            {singleOtherJob && Array.isArray(singleOtherJob?.docs) && singleOtherJob.docs.length > 0 ? (
              <>
                {singleOtherJob.docs
                  .filter((item: any) => item.id !== id)
                  .map((item: any, idx: number) => (
                    <Link href={sellerRoutes.invitation(item?.id)} key={item?.id ?? idx}>
                      <p className="text-primary mt-4 text-base font-medium break-all underline">{item?.title ?? 'Untitled Job'}</p>
                    </Link>
                  ))}
                <DynamicPagination paginationData={singleOtherJob} currentPage={page} onPageChange={setPage} />
                {/* {(singleOtherJob?.hasNextPage || singleOtherJob?.hasPrevPage) && (
                  <div className="mt-4 flex gap-2">
                    <Button
                      variant="outline"
                      className="transform duration-300"
                      disabled={page <= 1}
                      onClick={() => setPage(prev => Math.max(prev - 1, 1))}
                    >
                      Previous
                    </Button>
                    <Button
                      variant="outline"
                      className="transform duration-300"
                      disabled={!singleOtherJob?.hasNextPage}
                      onClick={() => setPage(singleOtherJob?.nextPage || 1)}
                    >
                      Next
                    </Button>
                  </div>
                )} */}
              </>
            ) : (
              <p className="mt-4 text-base text-gray-500">No other open jobs found.</p>
            )}
          </div>
        </div>
      </div>

      <div className="col-span-full md:col-span-4">
        <div className="w-full rounded-lg bg-white p-6">
          <div className="mb-2 rounded-lg bg-gray-50 p-4">
            <p className="text-sm text-gray-600">Send a Proposal for: 1 bid</p>
            <p className="text-base text-gray-800">Available Bids: {user?.connects || 0}</p>
          </div>
          {hasInvitation && (
            <div className="text-primary mb-4 rounded-lg bg-gray-50 px-4 py-3 text-sm">You have received an invitation from the buyer.</div>
          )}

          {user && (
            <div className="w-full">
              {!user || user?.connects <= 0 || !user?.verified || isApplicant || !id ? (
                <Button disabled={isApplicant || !id} onClick={() => handelVerificationModal(user as IUser)} className="w-full text-white">
                  Apply Now
                </Button>
              ) : (
                <Link
                  href={`/seller/find-work/submit-proposal/${id}`}
                  className="bg-primary hover:bg-primary/80 flex w-full flex-col rounded-md p-2 text-center text-sm text-white"
                >
                  Apply Now
                </Link>
              )}
            </div>
          )}
          <div className="mt-6">
            <h2 className="mb-3 font-medium text-gray-800">About the Client</h2>
            <ul className="space-y-2 text-sm text-gray-600">
              <li>
                <span className="font-medium">
                  {clientDetails?.paymentVerified ? (
                    <span className="flex items-center gap-1">
                      <BadgeCheck size={20} className="shrink-0 text-green-600" /> Payment Verified
                    </span>
                  ) : (
                    <span className="flex items-center gap-1">
                      <BadgeMinus size={20} className="shrink-0" /> Payment Not Verified
                    </span>
                  )}
                </span>
              </li>
              <li className="flex items-center gap-1">
                <MapPin size={20} className="shrink-0" /> {[clientDetails?.city, clientDetails?.country].filter(i => !!i).join(', ')}
              </li>
              <li className="flex items-center gap-2">
                <CalendarDays size={20} className="shrink-0" /> Member since {clientDetails?.memberSince}
              </li>
              {/* <li className="flex items-center gap-2">
                <Star size={20} /> {clientDetails?.reviews} reviews
              </li> */}
              <li className="flex items-center gap-2">
                <BriefcaseBusiness size={20} className="shrink-0" /> {clientDetails?.openJobs} open jobs
              </li>
              <li className="flex items-center gap-2">
                <Star size={20} className="shrink-0" />
                {clientDetails?.rating ? `${clientDetails.rating} / 5` : 'No rating yet'}
              </li>
            </ul>
          </div>
        </div>
      </div>

      <CustomModal open={open} setOpen={setOpen} className="bg-primary max-w-xl border-none text-center">
        <NoBidPointsModal setOpen={setOpen} />
      </CustomModal>
      <VerificationMessage open={isModalOpen} onClose={() => setIsModalOpen(false)} userType={user?.user?.role.name} />
    </div>
  )
}
