'use client'

import { FreelancerCard } from '@/app/(buyer)/buyer/component/FreelancerCard'
import FreelancerCardSkeleton from '@/app/(buyer)/buyer/component/FreelancerCardSkeleton'
import { getHasActiveSubscription, getSubscriptionAccess } from '@/app/subscriptionAccess'
import PaginationControl from '@/components/custom/Pagination'
import { useGetPreferredSellersQuery, useGetSellersQuery } from '@/store/features/seller/sellerApi'
import { IuserLocationTypeLocal } from '@/types'
import { useAnimate, useInView } from 'motion/react'
import { useSearchParams } from 'next/navigation'
import { useEffect, useState } from 'react'
import locationData from '../../../../../../db/districts-cities-postal.json'

interface BoostProps {
  status: 'active' | 'inactive' // Restricting status to specific values for clarity
  amount: number | null // Amount can be a number or null
  endDate: Date | null // End date can be a Date object or null
}

function formatPrice(amount: number) {
  if (amount < 1_000) {
    return amount // Show numbers below 1,000 as-is
  }

  if (amount < 1_000_000) {
    // Thousands (1,000 - 999,999)
    return `${Math.floor(amount / 1000)}k`
  }

  if (amount < 1_000_000_000) {
    // Millions (1,000,000 - 999,999,999)
    return `${Math.floor(amount / 1_000_000)}m`
  }

  // Billions (1,000,000,000+)
  return `${Math.floor(amount / 1_000_000_000)}b`
}

export default function Sellers({ viewerRole, userLatLong }: { viewerRole: string; userLatLong: IuserLocationTypeLocal | null }) {
  const searchParams = useSearchParams()
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 10
  const filter = searchParams.get('filter') || '' // y = filter search opten

  useEffect(() => {
    setCurrentPage(1)
  }, [searchParams.toString(), userLatLong])

  // 👇 Extract and build filter query from URL params
  const buildQueryFromParams = () => {
    const name = searchParams.get('q') || ''
    const districtParam = searchParams.get('district')
    const cities = searchParams.getAll('city')
    const categories = searchParams.getAll('category')
    const minRate = parseInt(searchParams.get('minRate') || '0')
    const maxRate = parseInt(searchParams.get('maxRate') || '50000')
    // const sortBy = searchParams.get('sortBy') || 'createdAt:desc'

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
      }
      // sortBy
    }

    if (name) {
      query.where.user.AND.push({
        name: { contains: name, mode: 'insensitive' }
      })
    }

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

    query.where.AND.push({ rate: { gte: minRate } }, { rate: { lte: maxRate } })

    if (categories.length > 0) {
      query.where.categories = {
        some: { id: { in: categories } }
      }
    }
    return query
  }

  const currentQuery = buildQueryFromParams()
  // get in the is query data get
  const { data: PreferredSellers, isLoading: PreferredSellersLoading } = useGetPreferredSellersQuery({
    // where: JSON.stringify(currentQuery.where),
    // sortBy: currentQuery.sortBy,
    ...(userLatLong ? { lat: userLatLong?.latitude, lng: userLatLong?.longitude } : {}),
    page: currentPage,
    limit: itemsPerPage
  })

  // get in a all telent person
  const {
    data: filterSeller,
    isLoading: allLoading,
    isFetching: allFetching
  } = useGetSellersQuery(
    {
      where: JSON.stringify(currentQuery.where),
      page: currentPage,
      limit: itemsPerPage
    },
    {
      skip: filter == 'n' || filter == ''
    }
  )
  const [scope, animate] = useAnimate()
  const isInView = useInView(scope)
  const sellerData = PreferredSellers?.docs?.length > 0 && (filter == 'n' || filter == '') ? PreferredSellers : filterSeller || []
  const totalPages = sellerData?.totalPages || 1

  useEffect(() => {
    if (isInView) {
      animate(scope.current, { opacity: 1 })
    }
  }, [isInView])

  const handlePageChange = (page: number) => {
    setCurrentPage(page)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div className="">
      <div
      // className="grid grid-cols-1 gap-3"
      >
        {PreferredSellersLoading || allLoading || allFetching ? (
          <div className="grid grid-cols-1 gap-3">
            {Array.from({ length: 10 }).map((_, idx) => (
              <FreelancerCardSkeleton key={idx} />
            ))}
          </div>
        ) : (
          <>
            {sellerData?.docs?.length > 0 ? (
              <div className="grid grid-cols-1 gap-3">
                {sellerData.docs.map((item: any, index: number) => {
                  const profileBoost = findHighestBoostedSubscription(item?.boosts || [])?.paid
                  const subscriptionCheck = getSubscriptionAccess(item?.sellerSubscriptions)
                  const proBadge = subscriptionCheck?.proBadge
                  const hasActiveSubscription = Boolean(getHasActiveSubscription(item?.sellerSubscriptions) ?? false)
                  const totalEr = item.totalEarned || 0
                  const freelancer = {
                    sellerId: item.id || '',
                    sellerUIdName: item?.user?.username ? `@${item.user.username}` : item.id || '',
                    name: item.user?.name || '',
                    proBadge,
                    boost: profileBoost,
                    title: item.title || '',
                    amount: item.amount || 0,
                    paymentType: item.paymentType || '',
                    location: item.user?.address?.city ? item.user?.address?.city : item.user?.address?.country || '',
                    hourlyRate: `NPR ${item.rate || 0}`,
                    earned: `NPR ${formatPrice(item.totalEarned)} ${totalEr >= 1000 ? '+' : ''} Earned`,
                    bio: item.description || '',
                    skills:
                      item.categories?.map((category: any) => ({
                        name: category.name,
                        key: category.id
                      })) || [],
                    profileImage: item.user?.avatar || '',
                    index: index,
                    page: currentPage,
                    isVerified: item?.verified,
                    contract: item?._count?.contract || 0,
                    showVerified: hasActiveSubscription && item?.verified
                  }

                  return <FreelancerCard key={index} viewerRole={viewerRole} buttonShow={false} isFavIcon={false} {...freelancer} />
                })}
              </div>
            ) : (
              <div className="mb-4 flex flex-col items-center rounded-md border border-gray-200 bg-gray-50 px-4 py-6 text-center shadow-sm">
                <span className="text-primary mb-1 text-lg font-semibold">No matching talents found</span>
                <span className="mb-2 text-gray-600">We couldn't find any talents that match your filters.</span>
                {/* <span className="text-gray-500">Check out some other recommended talents below!</span> */}
              </div>
            )}
          </>
        )}
      </div>

      {totalPages > 1 ? (
        <PaginationControl
          currentPage={currentPage}
          totalPages={totalPages}
          hasNextPage={sellerData?.hasNextPage}
          hasPrevPage={sellerData?.hasPrevPage}
          onPageChange={handlePageChange}
        />
      ) : (
        <></>
      )}
    </div>
  )
}

// boost profile function

// TypeScript interfaces
interface Boost {
  id: string
  amount: string
  duration: number
  startDate: string
  endDate: string
  amountPerDay: number
  paid: boolean
  status: string
  visible: boolean
  createdAt: string
}

// Helper function similar to Dart's firstWhereOrNull
function firstWhereOrNull<T>(array: T[], predicate: (item: T) => boolean): T | null {
  for (const item of array) {
    if (predicate(item)) {
      return item
    }
  }
  return null
}

// Main function
export function findHighestBoostedSubscription(boosts?: Boost[]): Boost | null {
  // Get active boosts and sort by amount in descending order
  const highestBoostedSubscription = (boosts ?? [])
    .filter(e => e.status === 'active')
    .sort((a, b) => (b.amount ?? '').localeCompare(a.amount ?? ''))
  // Find the first active boost with endDate in the future
  const highestBoostedActivePack = firstWhereOrNull(highestBoostedSubscription, e => new Date(e.endDate ?? new Date()) > new Date())

  return highestBoostedActivePack
}
