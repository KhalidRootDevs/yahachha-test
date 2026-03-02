import PaginationControl from '@/components/custom/Pagination'
import ProjectCardLoading from '@/components/loading-skeleton/ProjectCardLoading'
import { Input } from '@/components/ui/input'
import { motion } from 'framer-motion'

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useDebounce } from '@/hooks/useDebounce'
import { buyerRoutes } from '@/routes/routes'
import { useGetProjectsQuery } from '@/store/features/project/projectApi'
import { useSocketNotificationAndSound } from '@/utils/socket-info/socket-notification-and-sound'
import { Filter, Search } from 'lucide-react'
import Image from 'next/image'
import { useRouter, useSearchParams } from 'next/navigation'
import { useEffect, useState } from 'react'
import ContractJobCard from '../ContractJobCard'
import CreateJobPostButton from './CreateJobPostButton'

export default function PublishedJob({ userId }: { userId: string }) {
  const [currentPage, setCurrentPage] = useState(1)
  const searchParams = useSearchParams()
  const qParam = searchParams.get('q') || ''
  const [search, setSearch] = useState(qParam)
  const debouncedSearch = useDebounce(search, 300)
  const router = useRouter()
  const [statusFilter, setStatusFilter] = useState<'denied' | 'published' | 'pending_verification'>('published')

  useEffect(() => {
    setSearch(qParam)
  }, [qParam])

  useEffect(() => {
    setCurrentPage(1)
  }, [debouncedSearch, statusFilter, qParam])

  useEffect(() => {
    const params = new URLSearchParams(searchParams.toString())
    const currentQ = params.get('q') || ''

    if (debouncedSearch !== currentQ) {
      if (debouncedSearch) {
        params.set('q', debouncedSearch)
      } else {
        params.delete('q')
      }
      router.replace(`?${params.toString()}`, { scroll: false })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch, router])

  const {
    data: projectData,
    isLoading: projectDataLoading,
    // isFetching,
    refetch
  } = useGetProjectsQuery(
    {
      sortBy: 'postedAt:desc',
      where: JSON.stringify({ buyerId: userId, status: statusFilter }),
      page: currentPage,
      ...(debouncedSearch ? { search: debouncedSearch } : {})
    },
    { skip: !userId }
  )
  // ==========notification get then refetch data=======
  useSocketNotificationAndSound(refetch)
  // ==========notification get then refetch data=======

  const handlePageChange = (page: number) => {
    setCurrentPage(page)
    // Optionally scroll to top when changing pages
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <>
      <div className="mb-2 flex-row-reverse items-center justify-between space-x-4 sm:flex">
        <div className="mr-0 flex justify-end gap-2">
          {/* Status Filter */}
          <div className="flex flex-1 items-center space-x-2">
            <Filter className="hidden h-4 w-4 text-gray-500 sm:block" />
            <Select value={statusFilter} onValueChange={setStatusFilter as any}>
              <SelectTrigger className="w-full flex-1 border-gray-200 bg-white/80 focus:border-blue-400 focus:ring-blue-400 min-[350px]:w-45">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="published">
                  <div className="flex items-center space-x-2">
                    <div className="h-2 w-2 rounded-full bg-green-500"></div>
                    <span>Published</span>
                  </div>
                </SelectItem>
                <SelectItem value="pending_verification">
                  <div className="flex items-center space-x-2">
                    <div className="h-2 w-2 rounded-full bg-yellow-500"></div>
                    <span>Pending</span>
                  </div>
                </SelectItem>
                <SelectItem value="denied">
                  <div className="flex items-center space-x-2">
                    <div className="h-2 w-2 rounded-full bg-red-500"></div>
                    <span>Rejected</span>
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          <CreateJobPostButton />
        </div>
        <div className="relative my-4 w-full sm:max-w-xs">
          <Search className="absolute top-1/2 left-3 z-20 h-5 w-5 -translate-y-1/2 transform text-gray-400" />
          <Input
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full rounded-md border border-gray-300 p-1 py-4 pl-10 text-black"
            placeholder="Search jobs..."
          />
        </div>
      </div>

      {projectDataLoading ? (
        <ProjectCardLoading />
      ) : (
        <div className="space-y-4">
          {projectData?.docs?.length > 0 ? (
            <div className="w-full">
              {projectData?.docs?.map((data: any, index: number) => {
                //to do
                //need to add analytics data
                const jobData = {
                  id: data?.id || '1',
                  title: data?.title || '',
                  createdAt: data.postedAt,
                  closedDate: '',
                  status: data?.status || '',
                  proposal: data?.proposalCount || 0,
                  messages: data?.connections?.filter((item: any) => item.chatId !== null).length || 0,
                  fixedAmount: data?.fixedAmount || 0,
                  maxAmount: data?.maxAmount || 0,
                  minAmount: data?.minAmount || 0,
                  paymentType: data?.paymentType,
                  hired:
                    data?.contract?.filter((item: any) => ['active', 'ended', 'accepted', 'deadline_exceeded'].includes(item.status))
                      .length || 0,
                  isEdited: data?.connections?.length === 0,
                  isContractView: false,
                  redirectUrl: `${data?.status == 'denied' || data?.status == 'pending_verification' ? buyerRoutes.jobPostDetails(`${data?.id}`, `active=post`) : buyerRoutes.jobPostDetails(`${data?.id}`, `active=proposals`)}`,
                  boostInformation: {
                    boostAmount: data.boostAmount,
                    boosted: data.boosted,
                    projectBoost: data.projectBoost
                  },
                  analytics: data.analytics,
                  boostSection: true, // this is used to show the boost section in the card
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
                    <ContractJobCard key={index} {...jobData} />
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
          ) : (
            <div className="flex flex-col items-center justify-center space-y-4 rounded-lg border border-gray-300 py-10">
              <Image src="/images/no-job-post.png" alt="No Data Found" width={300} height={300} className="object-cover" />
              <p className="text-lg font-medium text-gray-400">No job posts found</p>
              <CreateJobPostButton />
            </div>
          )}
        </div>
      )}
    </>
  )
}
