import PaginationControl from '@/components/custom/Pagination'
import ProjectCardLoading from '@/components/loading-skeleton/ProjectCardLoading'
import { Input } from '@/components/ui/input'
import { useDebounce } from '@/hooks/useDebounce'
import { useGetProjectsQuery } from '@/store/features/project/projectApi'
import { useSocketNotificationAndSound } from '@/utils/socket-info/socket-notification-and-sound'
import { motion } from 'framer-motion'
import { Search } from 'lucide-react'
import Image from 'next/image'
import { useEffect, useState } from 'react'
import ContractJobCard from '../ContractJobCard'
import CreateJobPostButton from './CreateJobPostButton'

export default function UnpublishedJob({ userId }: { userId: string }) {
  const [currentPage, setCurrentPage] = useState(1)
  const [search, setSearch] = useState('')
  const debouncedSearch = useDebounce(search, 300)

  useEffect(() => {
    setCurrentPage(1)
  }, [debouncedSearch])

  const {
    data: projectData,
    isLoading: projectDataLoading,
    isFetching,
    refetch
  } = useGetProjectsQuery(
    {
      where: JSON.stringify({ buyerId: userId, status: 'unpublished' }),
      page: currentPage,
      limit: 10,
      ...(debouncedSearch ? { search: debouncedSearch } : {})
    },
    { skip: !userId }
  )

  // ==========notifimation get then refetch data=======
  useSocketNotificationAndSound(refetch)
  // ==========notifimation get then refetch data=======

  const handlePageChange = (page: number) => {
    setCurrentPage(page)
    // Optionally scroll to top when changing pages
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <>
      <div className="mb-2 flex items-center justify-between space-x-4">
        <div className="relative my-4 max-w-xs">
          <Search className="absolute top-1/2 left-3 z-20 h-5 w-5 -translate-y-1/2 transform text-gray-400" />
          <Input
            onChange={e => setSearch(e.target.value)}
            className="w-full rounded-md border border-gray-300 p-1 py-4 pl-10 text-black"
            placeholder="Search jobs..."
          />
        </div>
        {/* <Link href={buyerRoutes.jobPostCreate}>
          <Button className="bg-primary rounded-md px-4 py-2 text-white hover:bg-teal-600">Create a Job Post</Button>
        </Link> */}
        <CreateJobPostButton />
      </div>
      {projectDataLoading || isFetching ? (
        <ProjectCardLoading />
      ) : (
        <div className="space-y-4">
          {!projectData?.docs?.length ? (
            <div className="flex flex-col items-center justify-center space-y-4 rounded-lg border border-gray-300 py-10">
              <Image src="/images/no-job-post.png" alt="No Data Found" width={300} height={300} className="object-cover" />
              <p className="text-lg font-medium text-gray-400">No unpublished posts found</p>
              <CreateJobPostButton />
            </div>
          ) : (
            <div className="w-full">
              {projectData?.docs?.map((data: any, index: number) => {
                const jobData = {
                  id: data?.id || '1',
                  title: data?.title || '',
                  createdAt: data.postedAt,
                  paymentType: data?.paymentType,
                  closedDate: '',
                  status: data?.status || '',
                  proposal: data?.proposalCount || 0,
                  messages: data?.connections?.filter((item: any) => item.chatId !== null).length || 0,
                  fixedAmount: data?.fixedAmount || 0,
                  maxAmount: data?.maxAmount || 0,
                  minAmount: data?.minAmount || 0,
                  hired: data?.contract?.filter((item: any) => item.status === 'active' || item.status === 'ended').length || 0,
                  isEdited: data?.connections?.length === 0,
                  isContractView: true,
                  visible: data?.visible
                }

                return (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{
                      type: 'tween',
                      stiffness: 400,
                      damping: 25,
                      duration: 0.1 * (index + 1)
                    }}
                  >
                    <ContractJobCard {...jobData} />
                  </motion.div>
                )
              })}

              {projectData?.docs?.length && (
                <PaginationControl
                  currentPage={projectData.page}
                  totalPages={projectData?.totalPages}
                  hasNextPage={projectData?.hasNextPage}
                  hasPrevPage={projectData?.hasPrevPage}
                  onPageChange={handlePageChange}
                />
              )}
            </div>
          )}
        </div>
      )}
    </>
  )
}
