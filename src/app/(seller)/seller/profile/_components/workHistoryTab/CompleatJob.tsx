'use client'
import LogoLoader from '@/components/custom/loader'
import PaginationControl from '@/components/custom/Pagination'
import { useGetContractsQuery } from '@/store/features/contract/contractApi'
import { useSocketNotificationAndSound } from '@/utils/socket-info/socket-notification-and-sound'
import { Star } from 'lucide-react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { useState } from 'react'

export default function CompleatJob({ sellerId, activeTab, isEdit }: { sellerId?: string; activeTab: string; isEdit: boolean }) {
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 5
  const [expandedDescriptions, setExpandedDescriptions] = useState<{ [key: number]: boolean }>({})
  const {
    data: getContracts,
    isLoading,
    refetch
  } = useGetContractsQuery({
    ...(sellerId ? { sellerId } : {}),
    status: activeTab === 'completed' ? 'ended' : undefined,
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
      {isLoading ? (
        <div className="my-2 rounded-md border py-10 shadow">
          <LogoLoader className="h-auto" />
        </div>
      ) : (
        <div>
          {getContracts?.docs?.length ? (
            getContracts?.docs?.map((project: any, index: number) => (
              <div key={project?.project?.id} className="border-b border-gray-200 py-6">
                {isEdit ? (
                  <Link href={`/seller/profile/completed-job-details/${project?.id}`} className="text-primary font-medium hover:underline">
                    {project?.project?.title || 'Project title not available'}
                  </Link>
                ) : (
                  <span className="text-primary"> {project?.project?.title || 'Project title not available'}</span>
                )}
                <div className="mt-1 mb-2 flex items-center">
                  <div className="mr-2 flex">
                    {project?.project?.reviews?.length ? (
                      <div className="flex items-center">
                        {[...Array(parseInt(project?.project?.reviews[0]?.rating))].map((_, j) => (
                          <Star key={j} className="h-4 w-4 fill-amber-400 stroke-amber-400" />
                        ))}
                        {[...Array(5 - parseInt(project?.project?.reviews[0]?.rating))].map((_, j) => (
                          <Star key={j + project?.project?.reviews[0]?.rating} className="h-4 w-4 fill-gray-300 stroke-gray-300" />
                        ))}
                        <span className="ml-2 text-sm text-gray-600">({project?.project?.reviews[0]?.rating})</span>
                      </div>
                    ) : (
                      <span className="text-sm text-gray-600">No reviews available</span>
                    )}
                  </div>
                  <span className="text-sm text-gray-600">{new Date(project?.project?.createdAt).toLocaleDateString()}</span>
                </div>
                <p className="mb-1 text-sm text-gray-700">
                  {expandedDescriptions[project?.project?.id]
                    ? project?.project?.description || 'No description available.'
                    : (project?.project?.description?.slice(0, 300) || 'No description available.') +
                      (project?.project?.description?.length > 300 ? '...' : '')}
                  {project?.project?.description?.length > 300 && (
                    <button
                      className="ml-2 text-sm text-teal-600 hover:underline"
                      onClick={() => {
                        setExpandedDescriptions(prev => ({
                          ...prev,
                          [project?.project?.id ?? index]: !prev[project?.project?.id ?? index]
                        }))
                      }}
                    >
                      {expandedDescriptions[project?.project?.id] ? 'Show less' : 'Show more'}
                    </button>
                  )}
                </p>
              </div>
            ))
          ) : (
            <div className="flex flex-col items-center justify-center gap-4 rounded-sm border py-10 text-center shadow-sm">
              <img src="/images/hire-empty.png" alt="No Proposals Found" className="h-auto w-auto" />
              <h2 className="font-semibold text-gray-700 sm:text-xl">No Completed Jobs Found</h2>
              <p className="text-gray-500">There are currently no completed jobs available for viewing.</p>
            </div>
          )}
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
