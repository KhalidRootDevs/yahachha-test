'use client'

import SubmitProposalForm from '@/components/forms/seller/submitProposalForm'
import LocationComponent from '@/components/shared/LocationComponent'
import { RootState } from '@/store'
import { useGetSingleProjectQuery } from '@/store/features/project/projectApi'
import { useState } from 'react'
import { useSelector } from 'react-redux'

const Card = ({ title, children, className = '' }: { title?: string; className?: string; children: any }) => (
  <div className={`w-full rounded-lg border border-gray-200 bg-gray-50 p-6 ${className}`}>
    <h2 className="text-sm font-medium text-gray-800">{title}</h2>
    {children}
  </div>
)

const Badge = ({ text }: { text: string }) => (
  <span className="text-primary-150 rounded-full bg-[#FEFEFE] px-2 py-1 text-sm font-medium">{text}</span>
)

export default function SubmitProposalHome({ id = '1' }: { id?: string }) {
  const { user }: any = useSelector((state: RootState) => state?.auth)
  const [showFullDescription, setShowFullDescription] = useState(false)
  const { data: projectData, isLoading: projectDataLoading } = useGetSingleProjectQuery(id)

  const categoryWithSubCategory: string[] = []

  if (projectData?.category?.name) {
    categoryWithSubCategory.push(projectData.category.name)
  }

  if (Array.isArray(projectData?.subCategories)) {
    categoryWithSubCategory.push(...projectData.subCategories.map((subCategory: { name: string; id: string }) => subCategory.name))
  }

  if (projectDataLoading)
    return (
      <div className="my-10 rounded-lg bg-white p-5 shadow-md sm:p-6 md:p-10 lg:p-12 xl:p-16">
        {/* Header Skeleton */}
        <div className="mb-6 h-8 w-1/5 animate-pulse rounded bg-gray-200"></div>

        {/* Proposal Settings Skeleton */}
        <Card title="" className="mt-6">
          <div className="h-6 w-1/2 animate-pulse rounded bg-gray-200"></div>
          <div className="mt-2 h-4 w-1/4 animate-pulse rounded bg-gray-200"></div>
          <div className="mt-1 h-4 w-3/4 animate-pulse rounded bg-gray-200"></div>
        </Card>

        {/* Grid Skeleton */}
        <div className="my-5 grid grid-cols-1 gap-3 md:grid-cols-12">
          {/* Job Details Skeleton */}
          <Card className="col-span-12 md:col-span-9">
            <div className="h-6 w-1/2 animate-pulse rounded bg-gray-200"></div>
            <div className="mt-2 h-4 w-2/3 animate-pulse rounded bg-gray-200"></div>
            <div className="mt-4 h-4 w-1/4 animate-pulse rounded bg-gray-200"></div>

            {/* Badge Skeletons */}
            <div className="mt-4 flex flex-wrap gap-2">
              {Array.from({ length: 5 }).map((_, index) => (
                <div key={index} className="h-6 w-32 animate-pulse rounded bg-gray-200"></div>
              ))}
            </div>
          </Card>

          {/* Sidebar Cards Skeleton */}
          <div className="col-span-12 w-full space-y-2 md:col-span-3">
            {Array.from({ length: 3 }).map((_, index) => (
              <div key={index} className="h-20 animate-pulse rounded-md bg-gray-200 p-4 text-center"></div>
            ))}
          </div>
        </div>
      </div>
    )

  const expertLabels = [
    { value: 'entry', label: 'Entry' },
    { value: 'intermediate', label: 'Intermediate' },
    { value: 'expert', label: 'Expert' }
  ]

  const expertiseLabel = expertLabels.find(item => item.value === projectData?.expertise)?.label || 'Beginner'
  return (
    <div className="my-10 rounded-lg bg-white p-5 shadow-md sm:p-6 md:p-10 lg:p-12 xl:p-16">
      <h1 className="text-2xl font-semibold text-gray-800">Submit a Proposal</h1>

      <Card className="mt-6">
        <p className="text-lg font-semibold">Proposal Settings</p>
        <p className="mt-2 text-sm text-gray-600">This Proposal Requires 1 Bid</p>
        <p className="mt-1 text-sm text-gray-600">
          When you submit this proposal, you will have <span className="font-semibold">{user?.connects > 0 ? user?.connects - 1 : 0}</span>{' '}
          remaining.
        </p>
      </Card>

      {projectData?.title ? (
        <div className="my-5 grid grid-cols-1 gap-3 md:grid-cols-12">
          <Card className="col-span-12 md:col-span-9">
            <p className="text-lg font-semibold text-[#3F3F46]">Job Details</p>
            <p className="mt-3 text-2xl font-bold text-[#3F3F46]">{projectData?.title ?? ''}</p>
            <div className="pb-4">
              <LocationComponent city={projectData?.city} country={projectData?.country} type="submit_proposal_gray" />

              <div className="mb-4 text-gray-600"></div>
              {projectData?.description && (
                <div className="whitespace-pre-line">
                  {projectData.description.length > 300 && !showFullDescription
                    ? `${projectData.description.slice(0, 300)}...`
                    : projectData.description}
                </div>
              )}
            </div>
            {projectData?.description && projectData.description.length > 300 && (
              <button
                onClick={() => setShowFullDescription(!showFullDescription)}
                className="mb-3 flex items-center gap-1 text-sm font-medium text-blue-500 underline"
              >
                {showFullDescription ? 'Show Less' : 'View Details'}
              </button>
            )}

            <div className="mt-5">
              <h3 className="text-lg text-gray-500">Category</h3>
              <div className="mt-3 flex flex-wrap gap-[10px]">
                {categoryWithSubCategory &&
                  categoryWithSubCategory.map((name: string, index: number) => (
                    <p key={index} className="text-primary rounded-sm bg-white px-[10px] py-[2px] text-sm font-semibold">
                      {name}
                    </p>
                  ))}
              </div>
            </div>
          </Card>

          <div className="col-span-12 w-full space-y-2 md:col-span-3">
            {(projectData?.fixedAmount || (projectData?.maxAmount && projectData?.minAmount)) && (
              <Card className="text-center">
                {projectData.fixedAmount > 0 ? (
                  <span className="text-primary text-xl font-bold">
                    <span className="text-sm font-semibold text-[#71717A]">NPR</span> {Math.round(projectData.fixedAmount)}
                  </span>
                ) : (
                  <span className="text-primary text-xl font-bold">
                    <span className="text-sm font-semibold text-[#71717A]">NPR</span> {Math.round(projectData.minAmount)}
                    <span className="text-sm font-semibold text-[#71717A]"> - </span>
                    {Math.round(projectData.maxAmount)}
                    {/* <span className="text-sm font-semibold text-[#71717A]"> / Range </span> */}
                  </span>
                )}

                <p className="mt-1 text-sm text-gray-600">Estimated Price</p>
              </Card>
            )}

            {projectData?.expertise && (
              <Card className="text-center">
                <p className="text-primary text-xl font-bold">{expertiseLabel}</p>
                <p className="mt-1 text-sm text-gray-600">Expertise </p>
              </Card>
            )}

            <Card className="text-center">
              <LocationComponent city={projectData?.city} country={projectData?.country} type="submit_proposal_primary" />

              <p className="mt-1 text-sm text-gray-500">Location</p>
            </Card>
          </div>
        </div>
      ) : (
        <div className="my-8 flex flex-col items-center justify-center rounded-lg border border-gray-200 bg-gray-50 p-8 shadow-sm">
          <svg className="mb-4 h-12 w-12 text-gray-300" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M12 9v2m0 4h.01M21 12c0 4.97-4.03 9-9 9s-9-4.03-9-9 4.03-9 9-9 9 4.03 9 9z"
            />
          </svg>
          <div className="text-center text-xl font-semibold text-gray-700">This job post is not available right now.</div>
          <div className="mt-2 text-center text-base text-gray-500">Please try another job post or check back later.</div>
        </div>
      )}

      {projectData?.title ? (
        <SubmitProposalForm
          minAmountOfProject={projectData?.paymentType == 'hourly' ? projectData?.minAmount : projectData?.fixedAmount}
          projectId={id}
          projectPaymentType={projectData?.paymentType}
        />
      ) : (
        <></>
      )}
    </div>
  )
}
