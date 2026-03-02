'use client'

import LogoLoader from '@/components/custom/loader'
import JobPostDetails from '@/components/shared/JobPostDetails'
import { useAppSelector } from '@/hooks/use-store'
import { formatCurrency, formatDate, formatRangeCurrency, getDateDifference } from '@/lib/utils'
import { useGetSingleProjectQuery } from '@/store/features/project/projectApi'

export default function JobDetailsHome({ id }: { id: string }) {
  const { data: projectData, isLoading: projectDataLoading } = useGetSingleProjectQuery(id, { skip: !id })
  const { user } = useAppSelector(state => state.auth)
  const categoriesAndSubCategories = []
  if (projectData?.category?.name) {
    categoriesAndSubCategories?.push(projectData.category.name)
  }

  if (projectData?.subCategories.length > 0) {
    categoriesAndSubCategories.push(...projectData.subCategories.map((subCategoray: { name: string; id: string }) => subCategoray.name))
  }
  if (projectDataLoading) {
    return <LogoLoader />
  }
  const isApplicant = projectData?.connections.find((connections: { sellerId: string }) => connections.sellerId === user?.id)
  const hasInvitations = hasInvitation(projectData, user?.id)
  return (
    <div className="bg-white p-1 sm:p-4">
      <JobPostDetails
        id={projectData?.id}
        buyerId={projectData?.buyer?.id}
        title={projectData?.title || ''}
        isApplicant={isApplicant}
        hasInvitation={hasInvitations}
        location={[projectData?.city, projectData?.country].filter(i => !!i).join(', ')}
        // location={projectData?.city ? `${projectData?.city}, ${projectData?.country || ''}` : ''}
        postedTime={`${getDateDifference(new Date(projectData?.createdAt), new Date())} ago`}
        brief={projectData?.description || ''}
        estimatedPrice={
          projectData?.paymentType === 'hourly'
            ? formatRangeCurrency(Number(projectData?.minAmount), Number(projectData?.maxAmount))
            : formatCurrency(projectData?.fixedAmount)
        }
        expertise={projectData?.expertise}
        categoriesAndSubCategories={categoriesAndSubCategories || []}
        proposalCount={projectData?.proposalCount || 0}
        invitationCount={projectData?._count?.invitation || 0}
        // categories={[projectData?.country, serviceChecker(projectData?.serviceType), projectData?.options]}
        clientDetails={{
          paymentVerified: projectData?.buyer?.paymentVerified ?? false,
          rating: projectData?.buyer?.user?.rating_buyer || 0,
          city: projectData?.buyer?.user?.address?.city || '',
          country: projectData?.buyer?.user?.address?.country || '',
          memberSince: projectData?.buyer?.createdAt ? formatDate(String(projectData?.buyer?.createdAt)) : '',
          reviews: projectData?.buyer?.user?.reviewsRecieved || 0,
          openJobs: Number(projectData?.buyer?.ongoingProjectsCount) || 0
        }}
        biddingShow={true}
      />
    </div>
  )
}

function hasInvitation(jobDetails: any, currentUserId: string) {
  // 1. Check if user already applied (any contract matches)
  const alreadyApplied = (jobDetails?.contract ?? []).some((element: any) => element.sellerId === currentUserId)

  // 2. Find first invitation for this user
  const invitation = (jobDetails?.invitation ?? []).find((element: any) => element.sellerId === currentUserId)

  // 3. Return true only if invitation exists and user hasn't applied yet
  return invitation != null && !alreadyApplied
}
