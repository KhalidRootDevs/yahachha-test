import JobContractDetails from '@/app/(buyer)/buyer/job-post/_components/contracts/JobContractDetails'
import Error from '@/components/error/Error'
import fetchData from '@/lib/fetch'
import { getCookie } from '@/lib/seterAndGeterCookies'
import { cookies } from 'next/headers'

export default async function CompleteJobDetails({ id }: { id: string }) {
  const cookieStore = await cookies()
  const getCookieFingerprint = await getCookie('fingerprint')

  const singleContractData: any = await fetchData(`/contract/${id}`, {
    exHeader: {
      cookie: cookieStore.toString(),
      fingerprint: getCookieFingerprint
    }
  })
  if (singleContractData.status_code === 200) {
    return (
      <div>
        <div className="mx-auto max-w-7xl px-2 py-6 sm:px-4">
          <JobContractDetails
            role="seller"
            contractId={singleContractData?.data?.id || ''}
            title={singleContractData.data?.project?.title || ''}
            status={singleContractData.data?.status || ''}
            location={
              singleContractData.data?.project?.city
                ? singleContractData.data?.project?.city
                : singleContractData.data?.project?.country || ''
            }
            description={singleContractData.data?.project?.description || ''}
            totalAmount={singleContractData.data?.amount || 0}
            category={singleContractData.data?.project?.category?.name || ''}
            paymentType={singleContractData.data?.paymentType || ''}
            milestones={singleContractData.data?.milestones || []}
            userWithSellerInfo={{
              name: singleContractData.data?.buyer?.user?.name || '',
              bio: singleContractData.data?.buyer?.user?.address?.addressLine1 || '',
              avatarUrl: singleContractData.data?.buyer?.user?.avatar || '',
              id: singleContractData.data?.buyer?.id || '',

              completedProjects: singleContractData.data?.buyer?.completedProjects || 0,
              ongoingProjectsCount: singleContractData.data?.buyer?.ongoingProjectsCount || 0,
              paymentVerified: singleContractData.data?.buyer?.paymentVerified || false,
              totalSpent: singleContractData.data?.buyer?.totalSpent || 0
              // sellerId: singleContractData?.data?.seller?.userId || ''
            }}
            toId={singleContractData?.data?.buyer?.userId || ''}
            projectId={singleContractData?.data?.projectId || ''}
            reviews={singleContractData?.data?.review || []}
            dispute={singleContractData?.data?.dispute || false}
            deadline={singleContractData?.data?.deadline || ''}
            bill={singleContractData?.data?.bill || null}
          />
        </div>
      </div>
    )
  } else {
    return <Error />
  }
}
