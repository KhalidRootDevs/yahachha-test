import { findHighestBoostedSubscription } from '@/app/(seller)/seller/talent/components/Sellers'
import { getHasActiveSubscription, getSubscriptionAccess } from '@/app/subscriptionAccess'
import { formatPrice, sortByStatus } from '@/lib/utils'
import { buyerRoutes } from '@/routes/routes'
import { useGetContractsQuery } from '@/store/features/contract/contractApi'
import { useSocketNotificationAndSound } from '@/utils/socket-info/socket-notification-and-sound'
import Link from 'next/link'
import { FreelancerCard } from '../../component/FreelancerCard'
import FreelancerCardSkeleton from '../../component/FreelancerCardSkeleton'

export default function Hire({ id }: { id: string }) {
  const { data: GetContracts, isLoading, refetch } = useGetContractsQuery({ where: JSON.stringify({ projectId: id }) }, { skip: !id })

  // ==========notifimation get then refetch data=======
  useSocketNotificationAndSound(refetch)
  // ==========notifimation get then refetch data=======

  const sorted = sortByStatus(GetContracts || [])

  return (
    <div className="my-10 grid gap-3">
      {isLoading ? (
        <>
          {Array.from({ length: 10 }).map((_, idx) => (
            <FreelancerCardSkeleton key={idx} />
          ))}
        </>
      ) : sorted?.length > 0 ? (
        sorted.map((item: any, index: number) => {
          const totalEr = item?.seller?.totalEarned || 0
          const proBadge = getSubscriptionAccess(item?.sellerSubscriptions)?.proBadge
          const profileBoost = findHighestBoostedSubscription(item?.boosts || [])?.paid
          const hasActiveSubscription = Boolean(getHasActiveSubscription(item?.sellerSubscriptions) ?? false)
          const freelancer = {
            sellerId: item?.sellerId || '',
            sellerUIdName: item?.user?.username ? `@${item.user.username}` : item.sellerId || '',
            name: item?.seller?.user?.name || '',
            username: item.user?.username || '',
            title: item?.seller?.title || '',
            proBadge,
            boost: profileBoost,
            amount: item.amount ? item.amount : item?.rate || 0,
            paymentType: item.paymentType || '',
            location: item?.seller?.user?.address?.city ? item?.seller?.user?.address?.city : item?.seller?.user?.address?.country || '',
            hourlyRate: `NPR ${item?.seller?.rate || 0}`,
            earned: `NPR ${formatPrice(totalEr)} ${totalEr >= 1000 ? '+' : ''} Earned`,
            bio: item?.seller?.description || '',
            skills:
              item?.seller?.categories?.map((category: any) => ({
                name: category.name,
                key: category.id
              })) || [],
            profileImage: item?.seller?.user?.avatar || '',
            status: item.status || '',
            index: index,
            contract: item?._count?.contract || 0,
            showVerified: hasActiveSubscription && item?.verified,
            isVerified: item?.verified
          }

          return (
            <Link href={`${buyerRoutes.contractDetails(item?.id, freelancer.status)}`} key={freelancer.sellerId} className="cursor-pointer">
              <FreelancerCard buttonShow={false} projectPrice={true} {...freelancer} />
            </Link>
          )
        })
      ) : (
        <div className="flex flex-col items-center justify-center gap-4 rounded-sm border py-10 text-center shadow-sm">
          <img src="/images/hire-empty.png" alt="No Talents Found" className="h-auto w-auto" />
          <h2 className="font-semibold text-gray-700 sm:text-xl">No Hire Data Available</h2>
          <p className="text-gray-500">Currently, there are no accepted proposals for this job post.</p>
        </div>
      )}
    </div>
  )
}
