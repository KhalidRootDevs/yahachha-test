'use client'

import LogoLoader from '@/components/custom/loader'
import PaginationControl from '@/components/custom/Pagination'
import { formatRelativeTime } from '@/lib/utils'
import { useGetContractsQuery } from '@/store/features/contract/contractApi'
import { useSocketNotificationAndSound } from '@/utils/socket-info/socket-notification-and-sound'
import Link from 'next/link'
import { useState } from 'react'

export default function InprogressJob({ activeTab }: { activeTab: string }) {
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 5
  const {
    data: contractData,
    isLoading,
    refetch
  } = useGetContractsQuery({
    status: activeTab === 'inprogress' ? 'active,accepted,deadline_exceeded' : undefined,
    page: currentPage,
    limit: itemsPerPage
  })
  const getContracts: any = contractData?.docs || []
  const totalPages = contractData?.totalPages || 1
  const hasNextPage = contractData?.hasNextPage || false
  const hasPrevPage = contractData?.hasPrevPage || false

  // ==========notifimation get then refetch data=======
  useSocketNotificationAndSound(refetch)
  // ==========notifimation get then refetch data=======

  const handlePageChange = (page: number) => {
    setCurrentPage(page)
    // Optionally scroll to top when changing pages
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
  return (
    <div>
      {isLoading ? (
        <div className="my-2 rounded-md border py-10 shadow">
          <LogoLoader className="h-auto" />
        </div>
      ) : getContracts?.length > 0 ? (
        <div>
          {getContracts?.map((data: any, index: number) => (
            <div key={index} className="border-b border-gray-200 py-6">
              <Link href={`/seller/profile/in-progress-job-details/${data?.id}`}>
                <p className="text-lg font-medium text-teal-600 hover:underline">
                  {' '}
                  {data?.project?.title || 'Project title not available'}{' '}
                  <span
                    className={`ml-2 rounded px-2 py-1 text-xs font-semibold ${
                      data?.status === 'active'
                        ? 'bg-green-100 text-green-700'
                        : data?.status === 'accepted'
                          ? 'bg-yellow-100 text-yellow-700'
                          : 'bg-gray-100 text-gray-500'
                    }`}
                  >
                    {data?.status === 'active'
                      ? 'Ongoing'
                      : data?.status === 'accepted'
                        ? 'Payment processing'
                        : data?.status === 'deadline_exceeded'
                          ? 'Missed Deadline'
                          : 'Unknown'}
                  </span>
                </p>
              </Link>

              <div className="mt-1 mb-2 flex items-center">
                <span className="text-sm font-normal text-[#71717A]">
                  {formatRelativeTime(data.createdAt) || 'Application date not available'}
                </span>
              </div>
              <div className="mt-1 mb-2 flex items-center">
                <span className="text-sm font-normal text-[#71717A]">
                  Initiated{' '}
                  {new Date(data.createdAt).toLocaleString('en-US', { month: 'numeric', year: 'numeric' }) ||
                    'Application date not available'}
                </span>
              </div>
            </div>
          ))}
          {getContracts?.length > 0 && totalPages > 1 && (
            <PaginationControl
              currentPage={currentPage}
              totalPages={totalPages}
              hasNextPage={hasNextPage}
              hasPrevPage={hasPrevPage}
              onPageChange={handlePageChange}
            />
          )}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center gap-4 rounded-sm border py-10 text-center shadow-sm">
          <img src="/images/hire-empty.png" alt="No Proposals Found" className="h-auto w-auto" />
          <h2 className="font-semibold text-gray-700 sm:text-xl">No In Progress Job Found</h2>
          <p className="text-gray-500">You currently have no In Progress Job submitted.</p>
        </div>
      )}
    </div>
  )
}
