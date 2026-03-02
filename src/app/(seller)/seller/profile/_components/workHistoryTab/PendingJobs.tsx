'use client'

import LogoLoader from '@/components/custom/loader'
import PaginationControl from '@/components/custom/Pagination'
import { formatRelativeTime } from '@/lib/utils'
import { useGetContractsQuery } from '@/store/features/contract/contractApi'
import { useSocketNotificationAndSound } from '@/utils/socket-info/socket-notification-and-sound'
import Link from 'next/link'
import { useState } from 'react'

export default function PendingJobs({ activeTab }: { activeTab: string }) {
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 5
  const {
    data: getContracts,
    isLoading,
    refetch
  } = useGetContractsQuery({
    status: activeTab === 'contracts' ? 'pending' : undefined,
    page: currentPage,
    limit: itemsPerPage
  })

  // ==========notifimation get then refetch data=======
  useSocketNotificationAndSound(refetch)
  // ==========notifimation get then refetch data=======

  const totalPages = getContracts?.totalPages || 1
  const hasNextPage = getContracts?.hasNextPage || false
  const hasPrevPage = getContracts?.hasPrevPage || false

  const handlePageChange = (page: number) => {
    setCurrentPage(page)
    // Optionally scroll to top when changing pages
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
  return (
    <div>
      {' '}
      {isLoading ? (
        <div className="my-2 rounded-md border py-10 shadow">
          <LogoLoader className="h-auto" />
        </div>
      ) : getContracts?.docs?.length > 0 ? (
        getContracts?.docs?.map((data: any, index: number) => (
          <div key={index} className="border-b border-gray-200 py-6">
            <Link href={`/seller/profile/contract-details/${data.id}`}>
              <p className="text-lg font-medium text-teal-600 hover:underline"> {data?.project?.title || 'Project title not available'}</p>
            </Link>

            <div className="mt-1 mb-2 flex items-center">
              <span className="text-sm font-normal text-[#71717A]">
                {formatRelativeTime(data.createdAt) || 'Application date not available'}
              </span>
            </div>
          </div>
        ))
      ) : (
        <div className="flex flex-col items-center justify-center gap-4 rounded-sm border py-10 text-center shadow-sm">
          <img src="/images/hire-empty.png" alt="No Talents Found" className="h-auto w-auto" />
          <h2 className="font-semibold text-gray-700 sm:text-xl">No Contact Data Available</h2>
          <p className="text-gray-500">Currently, there are no accepted proposals for this job post.</p>
        </div>
      )}
      {getContracts?.docs?.length > 0 && totalPages > 1 && (
        <PaginationControl
          currentPage={currentPage}
          totalPages={totalPages}
          hasNextPage={hasNextPage}
          hasPrevPage={hasPrevPage}
          onPageChange={handlePageChange}
        />
      )}
    </div>
  )
}
