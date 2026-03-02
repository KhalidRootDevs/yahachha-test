'use client'

import { getSubscriptionAccess } from '@/app/subscriptionAccess'
import ProButton from '@/components/pages/seller/pro-button'
import VerifiedBadge from '@/components/pages/seller/verified-badge'
import Avatar from '@/components/shared/Avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import useViewTracker from '@/hooks/useViewTracker'
import { cn } from '@/lib/utils'
import { buyerRoutes, sellerRoutes } from '@/routes/routes'
import socket from '@/utils/socket-info/socket'

import { Briefcase, Heart, MapPin, Wallet } from 'lucide-react'
import moment from 'moment'
import Link from 'next/link'
import { useRef } from 'react'

interface Skill {
  name: string
  key: string
}

interface FreelancerCardProps {
  sellerId: string
  sellerUIdName: string
  name: string
  proBadge?: boolean
  boost?: boolean
  buttonShow?: boolean
  inviteShow?: boolean
  title: string
  viewerRole?: string
  amount: number
  paymentType: 'hourly' | 'milestoneBased' | 'projectBased'
  location: string
  hourlyRate: string
  earned: string
  bio: string
  skills: Skill[]
  profileImage: string
  isFavorite?: boolean
  isFavIcon?: boolean
  onFavoriteToggle?: () => void
  onInvite?: () => void
  onInviteSend?: boolean
  onHire?: () => void
  onHireSend?: boolean
  maxSkillsToShow?: number
  projectPrice?: boolean
  status?: string
  page?: number
  index?: number
  isVerified?: boolean
  contract?: number
  projectStatus?: string
  showVerified: boolean
}

export function FreelancerCard({
  sellerId,
  sellerUIdName,
  viewerRole = 'buyer',
  name,
  proBadge = false,
  boost = false,
  title,
  amount,
  location,
  earned,
  buttonShow = true,
  inviteShow = true,
  bio,
  skills,
  profileImage,
  isFavorite = false,
  isFavIcon = false,
  onFavoriteToggle,
  onInvite,
  onInviteSend,
  onHire,
  onHireSend,
  maxSkillsToShow = 5,
  projectPrice = false,
  status,
  page,
  index = 0,
  isVerified,
  contract,
  projectStatus,
  showVerified
}: FreelancerCardProps) {
  const visibleSkills = skills?.slice(0, maxSkillsToShow)
  const remainingSkills = skills?.length - maxSkillsToShow
  const cardRef = useRef<HTMLDivElement>(null)
  const handleClick = () => {
    socket.emit('boost_analytics', {
      target: 'seller',
      action: 'click',
      id: sellerId,
      date: moment().format('YYYY-MM-DDTHH:mm:ss.SSS') + 'Z'
    })
  }

  //@ts-ignore
  useViewTracker(cardRef, {
    itemId: sellerId,
    page: page,
    indexInPage: index,
    target: 'seller'
  })
  const isFree = getSubscriptionAccess()?.isFree
  const proSubscription = getSubscriptionAccess()?.proBadge

  return (
    <div ref={cardRef} className={`rounded-lg border border-gray-200 bg-white p-4 shadow-sm`}>
      <div className="flex flex-col gap-2 md:flex-row md:gap-4">
        {/* Profile Image and Favorite Button */}
        <div className="relative flex shrink-0 items-center gap-4 md:block">
          {boost ? (
            <div className="relative size-14">
              {/* Rotating border */}
              <div className="animate-spin-slow absolute inset-0 rounded-full bg-[conic-gradient(#02958A,#FACC15,#FF5400,#02958A)] p-1">
                <div className="bg-background h-full w-full rounded-full"></div>
              </div>

              {/* Avatar inside (static) */}
              <Avatar
                className="absolute top-1/2 left-1/2 size-12 -translate-x-1/2 -translate-y-1/2 rounded-full"
                fallbackClassName="to-primary from-secondary bg-linear-to-r text-lg font-bold text-white"
                src={profileImage}
                name={name}
              />
            </div>
          ) : (
            <Avatar
              className={`relative size-12 overflow-hidden rounded-full border-2 md:size-14 ${boost && 'border-primary border-3'}`}
              fallbackClassName={`bg-primary/5 text-primary text-lg ${boost && 'border-primary border'}`}
              src={profileImage}
              name={name}
            />
          )}

          {/* mobile design */}
          <div className="flex flex-col justify-between gap-2 md:hidden">
            {/* Name and Title */}
            <div className="w-full">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <Link
                    href={viewerRole === 'buyer' ? buyerRoutes.profileView(sellerUIdName) : sellerRoutes.profile('seller', sellerUIdName)}
                    className="group flex items-center gap-2"
                  >
                    <div className="flex items-center gap-1">
                      <h3 onClick={() => handleClick()} className="text-lg font-medium text-gray-900">
                        {name}
                      </h3>

                      {(viewerRole === 'buyer' || (viewerRole === 'seller' && proSubscription)) && proBadge ? (
                        <ProButton />
                      ) : (viewerRole === 'buyer' || (viewerRole === 'seller' && !isFree)) && isVerified && showVerified ? (
                        <VerifiedBadge />
                      ) : (
                        ''
                      )}
                      {/* {  proBadge ? <ProButton /> : isVerified ? <VerifiedBadge /> : ''} */}
                    </div>
                    {/* {proBadge && (
                      <span className="border-primary bg-primary/10 text-primary ml-2 inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-semibold">
                        <svg className="text-primary mr-1 h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
                          <path d="M10 2l2.39 4.84 5.34.78-3.87 3.77.91 5.32L10 13.77l-4.77 2.51.91-5.32L2.27 7.62l5.34-.78L10 2z" />
                        </svg>
                        Pro
                      </span>
                    )} */}
                    {status && (
                      <Badge className="hover:bg-primary capitalize hover:text-white">
                        {status === 'accepted' ? 'Waiting for your payment' : status}
                      </Badge>
                    )}
                  </Link>
                  {projectPrice && <p className="text-lg font-semibold">NPR {amount || 0}</p>}
                </div>
                <p className="text-sm text-gray-600">{title}</p>
              </div>
            </div>

            {/* Action Buttons */}
            <div className={cn('flex gap-2 self-start sm:self-center', { hidden: !buttonShow })}>
              <Button
                variant="outline"
                disabled={(projectStatus && projectStatus != 'published') || onInviteSend}
                size="sm"
                onClick={onInvite}
                className={cn('h-9 px-4', { hidden: !inviteShow })}
              >
                Invite
              </Button>

              <Button
                size="sm"
                disabled={(projectStatus && projectStatus != 'published') || onHireSend}
                onClick={onHire}
                className="h-9 bg-teal-600 px-4 hover:bg-teal-700"
              >
                Hire
              </Button>
            </div>
            {isFavIcon && (
              <div className={cn('flex gap-2 self-start sm:self-center')}>
                <button onClick={onFavoriteToggle} className={cn('rounded-full p-1.5')}>
                  <Heart size={18} className={isFavorite ? 'fill-rose-500 text-rose-500' : 'text-gray-300'} />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Profile Info */}
        <div className="flex flex-1 flex-col">
          <div className="hidden flex-col justify-between gap-2 md:flex md:flex-row">
            {/* Name and Title */}
            <div className="w-full">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <Link
                    href={viewerRole === 'buyer' ? buyerRoutes.profileView(sellerUIdName) : sellerRoutes.profile('seller', sellerUIdName)}
                    className="group flex items-center gap-2"
                  >
                    <div className="flex items-center gap-1">
                      <h3 onClick={() => handleClick()} className="text-lg font-medium text-gray-900">
                        {name}
                      </h3>

                      {(viewerRole === 'buyer' || (viewerRole === 'seller' && proSubscription)) && proBadge ? (
                        <ProButton />
                      ) : (viewerRole === 'buyer' || (viewerRole === 'seller' && !isFree)) && isVerified && showVerified ? (
                        <VerifiedBadge />
                      ) : (
                        ''
                      )}
                      {/* {  proBadge ? <ProButton /> : isVerified ? <VerifiedBadge /> : ''} */}
                    </div>
                    {/* {proBadge && (
                      <span className="border-primary bg-primary/10 text-primary ml-2 inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-semibold">
                        <svg className="text-primary mr-1 h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
                          <path d="M10 2l2.39 4.84 5.34.78-3.87 3.77.91 5.32L10 13.77l-4.77 2.51.91-5.32L2.27 7.62l5.34-.78L10 2z" />
                        </svg>
                        Pro
                      </span>
                    )} */}
                    {status && (
                      <Badge className="hover:bg-primary capitalize hover:text-white">
                        {status === 'accepted' ? 'Waiting for your payment' : status}
                      </Badge>
                    )}
                  </Link>
                  {projectPrice && <p className="text-lg font-semibold">NPR {amount || 0}</p>}
                </div>
                <p className="text-sm text-gray-600">{title}</p>
              </div>
            </div>

            {/* Action Buttons */}
            <div className={cn('flex gap-2 self-start sm:self-center', { hidden: !buttonShow })}>
              <Button
                variant="outline"
                disabled={(projectStatus && projectStatus != 'published') || onInviteSend}
                size="sm"
                onClick={onInvite}
                className={cn('h-9 px-4', { hidden: !inviteShow })}
              >
                Invite
              </Button>

              <Button
                size="sm"
                disabled={(projectStatus && projectStatus != 'published') || onHireSend}
                onClick={onHire}
                className="h-9 bg-teal-600 px-4 hover:bg-teal-700"
              >
                Hire
              </Button>
            </div>
            {isFavIcon && (
              <div className={cn('flex gap-2 self-start sm:self-center')}>
                <button onClick={onFavoriteToggle} className={cn('rounded-full p-1.5')}>
                  <Heart size={18} className={isFavorite ? 'fill-rose-500 text-rose-500' : 'text-gray-300'} />
                </button>
              </div>
            )}
          </div>

          {/* Location, Rate, Experience */}
          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-gray-500">
            {location && (
              <div className="flex items-center gap-1">
                <MapPin className="text-primary/90 size-4" />
                <span className="font-medium">{location}</span>
              </div>
            )}
            <div className="flex items-center gap-2">
              <Briefcase className="text-primary/90 size-4" />
              <span className="font-medium">{contract}</span>
            </div>

            <div className="flex items-center gap-2">
              <Wallet className="text-primary/90 size-[15px]" />
              <span className="font-medium"> {earned}</span>
            </div>
          </div>

          {/* Skills */}
          <div className="mt-3 flex flex-wrap gap-2">
            {visibleSkills?.map(skill => (
              <Badge
                key={skill.key}
                variant="secondary"
                className="text-primary rounded-full bg-[#F7F7F7] px-2 py-1 text-xs font-semibold capitalize hover:text-white"
              >
                {skill.name}
              </Badge>
            ))}
            {remainingSkills > 0 && (
              <Badge
                variant="secondary"
                className="text-primary rounded-full bg-[#F7F7F7] px-2 py-1 text-xs font-semibold capitalize hover:text-white"
              >
                +{remainingSkills}
              </Badge>
            )}
          </div>

          {/* Bio */}
          <p className="mt-3 w-full text-sm text-gray-600">{bio}</p>
        </div>
      </div>
    </div>
  )
}
