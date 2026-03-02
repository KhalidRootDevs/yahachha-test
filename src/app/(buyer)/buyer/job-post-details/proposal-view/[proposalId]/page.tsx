import Error from '@/components/error/Error'
import fetchData from '@/lib/fetch'
import { getCookie } from '@/lib/seterAndGeterCookies'
import { cookies } from 'next/headers'
import ProposalView from './_components/ProposalView'

export default async function page({ params }: { params: Promise<{ proposalId: string }> }) {
  const proposalId = (await params).proposalId
  const cookieStore = await cookies()
  const getCookieFingerprint = await getCookie('fingerprint')

  const singleProposalData: any = await fetchData(`/proposal/${proposalId}`, {
    exHeader: {
      cookie: cookieStore.toString(),
      fingerprint: getCookieFingerprint
    }
  })

  if (singleProposalData.status_code === 200) {
    return (
      <div className="mx-auto max-w-7xl px-2 py-6 sm:px-4">
        <ProposalView
          proposalId={singleProposalData.data.id || ''}
          title={singleProposalData.data.connection.project.title || ''}
          project={{
            category: singleProposalData.data.connection.project.category || {},
            subCategories: singleProposalData.data.connection.project.subCategories || []
          }}
          description={singleProposalData.data.connection.project.description || ''}
          coverLetter={singleProposalData.data.message || ''}
          paymentType={singleProposalData.data.paymentType || 'hourly'}
          status={singleProposalData.data.status || 'Ended'}
          shortlist={singleProposalData.data.shortlist || false}
          amount={singleProposalData.data.amount || 0}
          milestones={singleProposalData.data.milestones || []}
          paymentDate={singleProposalData.data.createdAt || ''}
          userWithSellerInfo={{
            avatarUrl: singleProposalData.data.connection.seller.user.avatar || '',
            bio: singleProposalData.data.connection.seller.title || '',
            id: singleProposalData.data.connection.seller?.id || '',
            name: singleProposalData.data.connection.seller.user.name || ''
          }}
          connectionId={singleProposalData.data.connection.id || ''}
          projectId={singleProposalData.data.connection.project.id || ''} // hire project id
          sellerId={singleProposalData.data.connection.seller.id || ''} // hire seller id
          deadline={singleProposalData.data.deadline}
        />
      </div>
    )
  } else {
    return <Error />
  }
}
