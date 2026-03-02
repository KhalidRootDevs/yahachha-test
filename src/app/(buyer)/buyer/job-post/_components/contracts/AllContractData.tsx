import PaginationControl from '@/components/custom/Pagination'
import ProjectCardLoading from '@/components/loading-skeleton/ProjectCardLoading'
import { Input } from '@/components/ui/input'
import { useDebounce } from '@/hooks/useDebounce'
import { buyerRoutes } from '@/routes/routes'
import { useGetContractsQuery } from '@/store/features/contract/contractApi'
import { useSocketNotificationAndSound } from '@/utils/socket-info/socket-notification-and-sound'
import { motion } from 'framer-motion'
import { Search } from 'lucide-react'
import Image from 'next/image'
import { useEffect, useState } from 'react'
import ContractJobCard from '../ContractJobCard'

export default function AllContractData({ status }: { status: 'pending' | 'active' | 'ended' | 'accepted' }) {
  const [currentPage, setCurrentPage] = useState(1)
  const [search, setSearch] = useState('')
  const debouncedSearch = useDebounce(search, 300)

  useEffect(() => {
    setCurrentPage(1)
  }, [debouncedSearch])

  const {
    data: getContractData,
    isLoading: contractLoading,
    // isFetching,
    refetch
  } = useGetContractsQuery({
    // where: JSON.stringify({ status: status === 'active' ? 'active,deadline_exceeded' : status }),
    status: status === 'active' ? 'active,deadline_exceeded' : status,
    page: currentPage,
    limit: 10,
    ...(debouncedSearch ? { search: debouncedSearch } : {})
  })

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
      <div className="relative my-5 mt-4 w-full sm:max-w-xs">
        <Search className="absolute top-1/2 left-3 z-20 h-5 w-5 -translate-y-1/2 transform text-gray-400" />
        <Input
          onChange={e => setSearch(e.target.value)}
          className="w-full rounded-md border border-gray-300 py-4 pl-10"
          placeholder="Search jobs..."
        />
      </div>
      {contractLoading ? (
        <ProjectCardLoading />
      ) : getContractData?.docs?.length > 0 ? (
        <>
          {getContractData?.docs?.map((data: any, index: number) => {
            const jobData = {
              id: data?.project?.id || '1',
              title: data?.project?.title || '',
              createdAt: data?.project?.postedAt,
              paymentType: data?.paymentType,
              status: data?.status || '',
              proposals: data?.proposalCount || 0,
              messages: data?.connections?.filter((item: any) => item.chatId !== null).length || 0,
              fixedAmount: data?.fixedAmount ? data?.fixedAmount : data.amount || 0,
              maxAmount: data?.maxAmount || 0,
              minAmount: data?.minAmount || 0,
              hired: data?.contract?.filter((item: any) => item.status === 'active').length || 0,
              isContractView: true,
              isEdited: false,
              redirectUrl: `${buyerRoutes.contractDetails(data?.id, 'pending')}`,
              visible: data?.project?.visible,
              isProjectClose: data.project.status == 'deleted'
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
                <ContractJobCard
                  key={index}
                  {...jobData}
                  userInformation={{
                    avatar: data?.seller?.user?.avatar || '',
                    bio: data?.seller?.title || '',
                    name: data?.seller?.user?.name || '',
                    id: data?.seller?.id || ''
                  }}
                />
              </motion.div>
            )
          })}
          <PaginationControl
            currentPage={getContractData.page}
            totalPages={getContractData?.totalPages}
            hasNextPage={getContractData?.hasNextPage}
            hasPrevPage={getContractData?.hasPrevPage}
            onPageChange={handlePageChange}
          />
        </>
      ) : (
        <div className="flex flex-col items-center justify-center space-y-4 rounded-lg border border-gray-300 py-10">
          <Image src="/images/no-job-post.png" alt="No Data Found" width={300} height={300} className="object-cover" />
          <p className="text-lg font-medium text-gray-400">
            No <span className="">{status == 'accepted' ? 'awaiting payment' : status == 'ended' ? 'complete' : status}</span> data found
          </p>
        </div>
      )}
    </div>
  )
}
