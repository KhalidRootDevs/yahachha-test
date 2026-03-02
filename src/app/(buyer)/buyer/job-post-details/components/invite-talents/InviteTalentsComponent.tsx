import { findHighestBoostedSubscription } from '@/app/(seller)/seller/talent/components/Sellers'
import { getHasActiveSubscription, getSubscriptionAccess } from '@/app/subscriptionAccess'
import PaginationControl from '@/components/custom/Pagination'
import { formatPrice } from '@/lib/utils'
import { useAddInvitationMutation } from '@/store/features/invitation/invitationApi'
import { useGetSellersQuery } from '@/store/features/seller/sellerApi'
import { useState } from 'react'
import toast from 'react-hot-toast'
import { FreelancerCard } from '../../../component/FreelancerCard'
import FreelancerCardSkeleton from '../../../component/FreelancerCardSkeleton'
import PaymentTermsForm from '../HireContact'

export default function InviteTalentsComponent({
  projectId,
  projectType,
  projectPrice,
  projectStatus
}: {
  projectId: string
  projectType: 'hourly' | 'milestoneBased' | 'projectBased'
  projectPrice: string
  projectStatus?: string
}) {
  const [currentPage, setCurrentPage] = useState(1)
  const [hireModal, setHireModal] = useState(false)

  const { data, isLoading } = useGetSellersQuery({ page: currentPage, limit: 10, projectId, invitation: true })
  const [hireSelectedUser, setHireSelectedUser] = useState<any>()

  const [addInvitation] = useAddInvitationMutation()

  const invitation = async (sellerId: string, projectId: string) => {
    const toastId = toast.loading('Sending invite, please wait...')
    const sendData = { sellerId, projectId }

    await addInvitation(sendData)
      .unwrap()
      .then(res => {
        if (res.id) {
          toast.success('Done! The recipient has received your invitation.', { id: toastId })
        }
      })
      .catch(err => {
        console.error(err?.data?.massage || err)
        toast.error('Failed to send invitation. Please try again.', { id: toastId })
      })
  }

  const handlePageChange = (page: number) => {
    setCurrentPage(page)
    // Optionally scroll to top when changing pages
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div className="my-10 grid gap-3">
      {isLoading ? (
        <>
          {Array.from({ length: 10 }).map((_, idx) => (
            <FreelancerCardSkeleton key={idx} />
          ))}
        </>
      ) : data?.docs?.length > 0 ? (
        data?.docs.map((item: any) => {
          const proBadge = getSubscriptionAccess(item?.sellerSubscriptions)
          const totalEr = item.totalEarned || 0
          const hasActiveSubscription = Boolean(getHasActiveSubscription(item?.sellerSubscriptions) ?? false)
          const profileBoost = findHighestBoostedSubscription(item?.boosts || [])?.paid
          // const isInvite = item.invitation.find((i: any) => i.projectId === projectId)
          const freelancer = {
            sellerId: item.id || '',
            sellerUIdName: item.id || '',
            boost: profileBoost,
            name: item.user?.name || '',
            username: item.user?.username || '',
            proBadge: proBadge?.proBadge,
            title: item.title || '',
            amount: item.amount || 0,
            paymentType: item.paymentType || '',
            location: item.user?.address?.city ? item.user?.address?.city : item.user?.address?.country || '',
            hourlyRate: `NPR ${item.rate || 0}`,
            earned: `NPR ${formatPrice(item.totalEarned)} ${totalEr >= 1000 ? '+' : ''} Earned`,
            bio: item.description || '',
            contract: item?._count?.contract || 0,
            skills:
              item.categories?.map((category: any) => ({
                name: category.name,
                key: category.id
              })) || [],
            profileImage: item.user?.avatar || '',
            // onInviteSend: isInvite,
            // onHireSend: !!isHire,
            showVerified: hasActiveSubscription && item?.verified,
            isVerified: item?.verified
          }

          return (
            <FreelancerCard
              projectStatus={projectStatus}
              key={freelancer.sellerId}
              buttonShow={true}
              inviteShow={false}
              {...freelancer}
              onInvite={() => invitation(freelancer.sellerId, projectId)}
              onHire={() => {
                setHireSelectedUser({
                  sellerId: freelancer?.sellerId,
                  projectId: projectId,
                  projectPaymentType: projectType,
                  amount: projectPrice
                })
                setHireModal(true)
              }}
            />
          )
        })
      ) : (
        <div className="flex flex-col items-center justify-center gap-4 rounded-sm border py-10 text-center shadow-sm">
          <img src="/images/hire-empty.png" alt="No Talents Found" className="h-auto w-auto" />
          <h2 className="text-lg font-semibold text-gray-700">No Talents Found</h2>
          <p className="text-sm text-gray-500">Try adjusting your filters or search criteria to find the talents you're looking for.</p>
        </div>
      )}

      {data?.docs?.length ? (
        <PaginationControl
          currentPage={data?.page}
          totalPages={data?.totalPages}
          hasNextPage={data?.hasNextPage}
          hasPrevPage={data?.hasPrevPage}
          onPageChange={handlePageChange}
        />
      ) : (
        <></>
      )}
      <PaymentTermsForm
        sellerId={hireSelectedUser?.sellerId || ''}
        projectId={hireSelectedUser?.projectId || ''}
        projectPaymentType={hireSelectedUser?.projectPaymentType || 'hourly'}
        amount={hireSelectedUser?.amount || ''}
        open={hireModal}
        setOpen={() => {
          setHireModal(false)
        }}
        type="invite"
      />
    </div>
  )
}
