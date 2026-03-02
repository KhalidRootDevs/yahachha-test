'use client'

import LogoLoader from '@/components/custom/loader'
import { useGetSingleContractQuery } from '@/store/features/contract/contractApi'
import InProgressDetails from './InProgressDetails'
import { useSocketContractUpdate } from '@/utils/socket-info/contract-update'
export default function InProgressHome({ id }: { id: string }) {
  const { data: getSingleContracts, isLoading, refetch } = useGetSingleContractQuery(id, { skip: !id })

  // revalidate in a thsi section with new data update
  useSocketContractUpdate({
    refetch
  })

  if (isLoading) {
    return <LogoLoader />
  }
  if (!getSingleContracts) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <div className="flex flex-col items-center rounded-lg bg-white p-8 shadow-md">
          <svg className="mb-4 h-12 w-12 text-gray-400" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M12 8v4m0 4h.01M21 12c0 4.97-4.03 9-9 9s-9-4.03-9-9 4.03-9 9-9 9 4.03 9 9z"
            />
          </svg>
          <h2 className="mb-2 text-xl font-semibold text-gray-700">No Contract Found</h2>
          <p className="text-center text-gray-500">
            There are currently no active contracts available for this job. Please check back later or contact support if you believe this
            is an error.
          </p>
        </div>
      </div>
    )
  }

  return <InProgressDetails contractData={getSingleContracts} />
}
