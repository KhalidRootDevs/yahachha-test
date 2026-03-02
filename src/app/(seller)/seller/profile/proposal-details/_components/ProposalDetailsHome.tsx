'use client'

import LogoLoader from '@/components/custom/loader'
import { useGetSingleProposalQuery } from '@/store/features/proposal/projectProposalApi'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'
import ProposalDetails from './ProposalDetails'

// Update the ProposalDetailsHome component to handle the new data structure
export default function ProposalDetailsHome({ id }: { id: string }) {
  const { data: getSingleProposal, isLoading } = useGetSingleProposalQuery(id, { skip: !id })
  const { replace } = useRouter()
  useEffect(() => {
    if (getSingleProposal?.status === 'accepted') {
      replace('/seller/profile?t=workHistory&ac=contracts')
    }
  }, [getSingleProposal?.status])
  if (isLoading) {
    return <LogoLoader />
  }

  return <ProposalDetails contactDetails={getSingleProposal} />
}
