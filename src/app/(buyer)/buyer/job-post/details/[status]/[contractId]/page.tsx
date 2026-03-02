'use server'
import Error from '@/components/error/Error'
import fetchData from '@/lib/fetch'
import { getCookie } from '@/lib/seterAndGeterCookies'
import { cookies } from 'next/headers'
import JobContractDetails from '../../../_components/contracts/JobContractDetails'

export default async function Page({ params }: { params: Promise<{ contractId: string; status: string }> }) {
  const cookieStore = await cookies()
  const { contractId, status } = await params
  const getCookieFingerprint = await getCookie('fingerprint')

  async function contractRefetch() {
    return await fetchData(`/contract/${contractId}`, {
      // tags: ['contract_up'],
      cache: 'no-store',
      exHeader: {
        cookie: cookieStore.toString(),
        fingerprint: getCookieFingerprint
      }
    })
  }
  const singleContractData: any = await contractRefetch()

  if (singleContractData.status_code === 200) {
    return (
      <div>
        <div className="mx-auto max-w-7xl px-2 py-6 sm:px-4">
          <JobContractDetails
            role="buyer"
            contractId={singleContractData?.data?.id || ''}
            title={singleContractData.data?.project?.title || ''}
            status={singleContractData.data?.status || ''}
            location={
              singleContractData.data?.project?.city
                ? `${singleContractData.data?.project?.city}, ${singleContractData.data?.project?.country}`
                : singleContractData.data?.project?.country || ''
            }
            description={singleContractData.data?.project?.description || ''}
            totalAmount={singleContractData.data?.amount || 0}
            category={singleContractData.data?.project?.category?.name || ''}
            paymentType={singleContractData.data?.paymentType || ''}
            milestones={singleContractData.data?.milestones || []}
            userWithSellerInfo={{
              name: singleContractData.data?.seller?.user?.name || '',
              bio: singleContractData.data?.seller?.title || '',
              avatarUrl: singleContractData.data?.seller?.user?.avatar || '',
              id: singleContractData.data?.seller?.id || ''
              // sellerId: singleContractData?.data?.seller?.userId || ''
            }}
            toId={singleContractData?.data?.seller?.userId || ''}
            projectId={singleContractData?.data?.projectId || ''}
            reviews={singleContractData?.data?.review || []}
            dispute={singleContractData?.data?.dispute || false}
            bill={singleContractData?.data?.bill}
            vatRequired={singleContractData?.data?.vatRequired}
            vatDocAdminApproval={singleContractData?.data?.seller_vat?.status}
            deadline={singleContractData?.data?.deadline}
            deadlineExtendRequests={singleContractData?.data?.deadlineExtendRequests}
          />
        </div>
      </div>
    )
  } else {
    return <Error />
  }
}
