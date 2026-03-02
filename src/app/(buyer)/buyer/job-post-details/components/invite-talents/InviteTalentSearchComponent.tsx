import { findHighestBoostedSubscription } from '@/app/(seller)/seller/talent/components/Sellers'
import { getHasActiveSubscription, getSubscriptionAccess } from '@/app/subscriptionAccess'
// Removed LogoLoader in favor of inline skeleton loader
import PaginationControl from '@/components/custom/Pagination'
import { formatPrice } from '@/lib/utils'
import { useAddInvitationMutation } from '@/store/features/invitation/invitationApi'
import { useGetSellersQuery } from '@/store/features/seller/sellerApi'
import { useSearchParams } from 'next/navigation'
import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import locationData from '../../../../../../../db/districts-cities-postal.json'
import { FreelancerCard } from '../../../component/FreelancerCard'
import FreelancerCardSkeleton from '../../../component/FreelancerCardSkeleton'
import PaymentTermsForm from '../HireContact'

export default function InviteTalentSearchComponent({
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
  const searchParams = useSearchParams()
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 10
  const [hireModal, setHireModal] = useState(false)
  const [hireSelectedUser, setHireSelectedUser] = useState<any>()
  const [addInvitation] = useAddInvitationMutation()

  // 👇 Extract and build filter query from URL params
  const buildQueryFromParams = () => {
    const name = searchParams.get('q') || ''
    const districtParam = searchParams.get('district')
    const cities = searchParams.getAll('city')
    const categories = searchParams.getAll('category')
    // const minRate = parseInt(searchParams.get('minRate') || '0')
    // const maxRate = parseInt(searchParams.get('maxRate') || '50000')
    const sortBy = searchParams.get('sortBy') || 'createdAt:desc'

    const query: any = {
      where: {
        user: {
          AND: [],
          blocked: false,
          status: 'active',
          deleted: false,
          visible: true
        },
        AND: [{ verified: true }, { visible: true }]
      },
      sortBy
    }

    if (name) {
      query.where.user.AND.push({
        name: { contains: name, mode: 'insensitive' }
      })
    }

    // if (locations.length > 0) {
    //   const locationConditions: any[] = []

    //   locations.forEach(loc => {
    //     if (loc === 'canada' || loc === 'germany') {
    //       locationConditions.push({ country: { contains: loc, mode: 'insensitive' } })
    //     } else {
    //       locationConditions.push({ city: { contains: loc, mode: 'insensitive' } })
    //     }
    //   })

    //   if (locationConditions.length > 0) {
    //     query.where.user.AND.push({ address: { OR: locationConditions } })
    //   }
    // }
    if (cities.length > 0) {
      const locationConditions: any[] = []

      cities.forEach(ct => {
        if (ct === 'canada' || ct === 'germany') {
          locationConditions.push({ country: { contains: ct, mode: 'insensitive' } })
        } else {
          locationConditions.push({ city: { contains: ct, mode: 'insensitive' } })
        }
      })

      if (locationConditions.length > 0) {
        query.where.user.AND.push({ address: { OR: locationConditions } })
      }
    }
    if (cities.length === 0 && districtParam) {
      const locationConditions: any[] = []

      const cities: string[] = (Object.entries(locationData).find(([district]) => district === districtParam) as any)?.[1]?.map(
        (city: any) => city.city
      )

      cities.forEach(ct => {
        if (ct === 'canada' || ct === 'germany') {
          locationConditions.push({ country: { contains: ct, mode: 'insensitive' } })
        } else {
          locationConditions.push({ city: { contains: ct, mode: 'insensitive' } })
        }
      })

      if (locationConditions.length > 0) {
        query.where.user.AND.push({ address: { OR: locationConditions } })
      }
      //   query.where.user.AND.push({ address: { OR: [{ city: { contains: district, mode: 'insensitive' } }] } })
    }

    // query.where.AND.push({ rate: { gte: minRate } }, { rate: { lte: maxRate } })

    if (categories.length > 0) {
      query.where.categories = {
        some: { id: { in: categories } }
      }
    }

    return query
  }

  const currentQuery = buildQueryFromParams()

  const { data, isLoading } = useGetSellersQuery({
    where: JSON.stringify(currentQuery.where),
    sortBy: currentQuery.sortBy,
    projectId: projectId,
    page: currentPage,
    limit: itemsPerPage
  })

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

  // Whenever search params change, reset current page
  useEffect(() => {
    setCurrentPage(1)
  }, [searchParams.toString()]) // convert URLSearchParams to string for dependency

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
          const proBadge = getSubscriptionAccess(item?.sellerSubscriptions)?.proBadge
          const totalEr = item.totalEarned || 0
          const profileBoost = findHighestBoostedSubscription(item?.boosts || [])?.paid
          // const isInvite = item.invitation.find((i: any) => i.projectId === projectId)
          const hasActiveSubscription = Boolean(getHasActiveSubscription(item?.sellerSubscriptions) ?? false)
          const freelancer = {
            sellerId: item.id || '',
            sellerUIdName: item.id || '',
            name: item.user?.name || '',
            username: item.user?.username || '',
            proBadge,
            boost: profileBoost,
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
