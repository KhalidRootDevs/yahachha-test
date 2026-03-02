import { findHighestBoostedSubscription } from '@/app/(seller)/seller/talent/components/Sellers'
import { getHasActiveSubscription, getSubscriptionAccess } from '@/app/subscriptionAccess'
import Avatar from '@/components/shared/Avatar'
import LocationComponent from '@/components/shared/LocationComponent'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import useViewTracker from '@/hooks/useViewTracker'
import { formatPrice } from '@/lib/utils'
import { buyerRoutes } from '@/routes/routes'
import { SellerDataProps } from '@/types'
import { Briefcase, MapPin, Star, Wallet } from 'lucide-react'
import Link from 'next/link'
import { useRef } from 'react'
import ProButton from './pro-button'
import VerifiedBadge from './verified-badge'

export default function SellerCard({ data, index }: { data: SellerDataProps; index?: number }) {
  // item?.user?.username ? `@${item.user.username}` : item.id || '',
  const cardRef = useRef<HTMLDivElement>(null)
  const {
    user: { name, avatar, address, rating },
    title,
    description,
    availableAmount,
    _count
  } = data
  const id = data?.user?.username ? `@${data.user.username}` : data.id || ''

  const proBadge = getSubscriptionAccess(data?.sellerSubscriptions)?.proBadge
  const hasActiveSubscription = getHasActiveSubscription(data?.sellerSubscriptions)
  const profileBoost = findHighestBoostedSubscription((data as any)?.boosts || [])?.paid

  const showVerifiedBadge = data?.verified && hasActiveSubscription

  const sellerid = data?.user?.seller?.id

  //@ts-ignore
  useViewTracker(cardRef, {
    itemId: sellerid,
    page: 1,
    indexInPage: index,
    target: 'seller'
  })

  return (
    <Card ref={cardRef} className="h-full px-4 py-6 shadow-none">
      <CardContent className="flex h-full flex-col justify-between p-0">
        <div className="h-full">
          <div className="flex items-center gap-3">
            {profileBoost ? (
              <div className="relative size-12 shrink-0">
                {/* Rotating border */}
                <div className="animate-spin-slow absolute inset-0 rounded-full bg-[conic-gradient(#02958A,#FACC15,#FF5400,#02958A)] p-1">
                  <div className="bg-background h-full w-full rounded-full"></div>
                </div>

                {/* Avatar inside (static) */}
                <Avatar
                  className="absolute top-1/2 left-1/2 size-10 -translate-x-1/2 -translate-y-1/2 rounded-full"
                  fallbackClassName="to-primary from-secondary bg-linear-to-r text-lg font-bold text-white"
                  src={avatar || ''}
                  name={name}
                />
              </div>
            ) : (
              <>
                <Avatar className="size-12" src={avatar || ''} name={name} />
              </>
            )}

            <div className="min-w-0 flex-1">
              <Link href={buyerRoutes.profileView(id)}>
                <div className="flex items-center gap-1.5">
                  <h3 title={name} className="truncate text-xl font-semibold text-gray-900">
                    {name}
                  </h3>
                  {/*  badge */}
                  {proBadge ? <ProButton className="ml-0" /> : Boolean(showVerifiedBadge) ? <VerifiedBadge /> : ''}
                </div>
              </Link>
              {/* location */}
              {(address?.city || address?.country) && (
                <div className="flex items-center gap-2">
                  <MapPin className="text-primary size-5" />
                  <LocationComponent city={address?.city || ''} country={address?.country} type="talent" />
                </div>
              )}
              {/* <p className="text-sm text-gray-500">{address?.country || 'N/A'}</p> */}
            </div>
          </div>
          {/* title */}
          <h4 className="mt-2 text-lg font-semibold">{title}</h4>

          <p className="mt-2 flex items-center justify-between gap-1 text-sm text-gray-500">
            <h5 className="text-primary flex gap-1">
              <Wallet className="size-4" />
              <span className="font-medium">
                NPR {formatPrice(Number(data?.user?.seller?.totalEarned))} {Number(data?.user?.seller?.totalEarned) >= 1000 ? '+' : ''}{' '}
                Earned
              </span>
            </h5>
            <span className="flex items-center gap-1">
              <Star className="h-4 w-4 text-yellow-500" />
              {rating?.toFixed(2) || '0.00'}
            </span>
            <span className="flex items-center gap-1">
              <Briefcase className="h-4 w-4" />
              {_count?.contract || 0}
            </span>
          </p>
          {description && <p className="mt-2 line-clamp-3 text-sm text-gray-500">{description}</p>}
        </div>
        <Link href={buyerRoutes.profileView(id)} className="mt-4 w-full">
          <Button variant="outline" className="mt-4 w-full">
            View Profile
          </Button>
        </Link>
      </CardContent>
    </Card>
  )
}
