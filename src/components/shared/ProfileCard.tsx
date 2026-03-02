'use client'

import { getHasActiveSubscription, getSubscriptionAccess } from '@/app/subscriptionAccess'
import ProButton from '@/components/pages/seller/pro-button'
import VerifiedBadge from '@/components/pages/seller/verified-badge'
import { cn } from '@/lib/utils'
import type { RootState } from '@/store'
import { useGetSingleSellersQuery } from '@/store/features/seller/sellerApi'
import type { ProfileCardProps } from '@/types'
import { buildImagePath } from '@/utils/buildImagePath'
import { MapPin, Star } from 'lucide-react'
import Link from 'next/link'
import type { FC } from 'react'
import { useSelector } from 'react-redux'
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar'
import LocationComponent from './LocationComponent'
import ProfileRatio from './ProfileRatio'

const ProfileCard: FC<ProfileCardProps> = ({ className }) => {
  const { user }: any = useSelector((state: RootState) => state?.auth)
  const { data: sellerData, isLoading } = useGetSingleSellersQuery(user?.id, { skip: user?.id === undefined })
  const hasProBadge = getSubscriptionAccess(sellerData?.sellerSubscriptions)?.proBadge

  const hasActiveSubscription = getHasActiveSubscription(sellerData?.sellerSubscriptions)

  const completionRate = user?.profileCompletion || 0

  const formatMemberSince = (date: string) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      year: 'numeric'
    })
  }

  return (
    <div className={cn('rounded-lg border bg-white p-4', className)}>
      {/* Header */}
      <div className="mb-4 flex items-center gap-3">
        <div className="relative">
          {/* <Image
            src={buildImagePath(user?.user?.avatar) || '/images/profile-avatar.webp'}
            alt={user?.user?.name || ''}
            width={48}
            height={48}
            className="h-12 w-12 rounded-lg object-cover"
          /> */}
          <Avatar>
            <AvatarImage src={buildImagePath(user?.user?.avatar) || '/images/profile-avatar.webp'} alt="@shadcn" />
            <AvatarFallback>{user?.user?.name?.charAt(0).toUpperCase()}</AvatarFallback>
          </Avatar>
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <h3 title={user?.user?.name} className="truncate font-semibold text-gray-900">
              {user?.user?.name}
            </h3>
            {hasProBadge ? <ProButton className="ml-0" /> : Boolean(user?.verified && hasActiveSubscription) ? <VerifiedBadge /> : ''}
          </div>

          <div className="flex items-center gap-1 text-xs text-gray-500">
            <MapPin className="h-3 w-3" />
            <LocationComponent city={user?.user?.address?.city} country={user?.user?.address?.country} type="profile" />
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="mb-4 grid grid-cols-3 gap-2">
        <div className="text-center">
          <div className="flex items-center justify-center gap-0.5">
            <span className="text-sm font-bold">
              {user?.user?.role?.name === 'seller'
                ? user?.user?.rating_seller
                : user?.user?.role?.name === 'buyer'
                  ? user?.user?.rating_buyer
                  : user?.user?.rating || 0}
            </span>
            <Star className="h-3 w-3 fill-current text-yellow-500" />
          </div>
          <p className="text-xs text-gray-500">Rating</p>
        </div>
        <div className="text-center">
          <div className="text-sm font-bold"> {Number(user?.totalEarned)?.toLocaleString('en-US') || 0}</div>
          <p className="text-xs text-gray-500">Earned</p>
        </div>

        <div className="text-center">
          <div className="text-sm font-bold">{user?.connects || 0}</div>
          <p className="text-xs text-gray-500">Bids</p>
        </div>
      </div>

      {/* Badges */}
      {/* <div className="mb-4 flex flex-wrap gap-1">
        {user?.verified && (
          <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-2 py-0.5 text-xs text-green-700">Verified</span>
        )}
        {user?.subscribed && (
          <span className="inline-flex items-center gap-1 rounded-full bg-blue-100 px-2 py-0.5 text-xs text-blue-700">Premium</span>
        )}
      </div> */}

      {/* Profile Completion */}
      {user?.user?.role?.name === 'seller' && (
        <div>
          <div className="mb-2 flex items-center justify-between">
            <span className="text-sm font-medium">Profile Completion</span>
            <span className="text-sm font-bold">{completionRate}%</span>
          </div>

          <ProfileRatio completeRate={completionRate} isValueShow={false} />

          <div className="mt-3 flex items-center justify-between">
            {completionRate < 100 ? (
              <Link href={'/seller/profile'} className="text-xs text-blue-600 hover:underline">
                Complete Profile
              </Link>
            ) : (
              <span className="text-xs font-medium text-green-600">Profile Complete ✓</span>
            )}
            <Link href={'/seller/profile'} className="text-xs text-gray-500 hover:underline">
              Edit Profile
            </Link>
          </div>

          <p className="mt-2 text-xs text-gray-500">A complete profile helps you attract more clients and build trust.</p>
        </div>
      )}
    </div>
  )
}

export default ProfileCard
