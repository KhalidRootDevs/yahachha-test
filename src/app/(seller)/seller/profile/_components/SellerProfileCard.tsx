'use client'

import ProButton from '@/components/pages/seller/pro-button'
import VerifiedBadge from '@/components/pages/seller/verified-badge'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/hooks/use-auth'
import { useAddDirectChatMutation } from '@/store/features/chat/chatApi'
import { IChat } from '@/types'
import { Edit, MapPin } from 'lucide-react'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import toast from 'react-hot-toast'
import EditNameModal from './editModals/edit-name-modal'
import EditProfileImgModal from './editModals/edit-profile-image-modal'
import EditTimeAndLocationModal from './editModals/edit-time-location-modal'
import EditLocationModal from '@/app/(buyer)/buyer/job-post/_components/edit-location-modal'
import { buildImagePath } from '@/utils/buildImagePath'

interface IAddress {
  id?: string
  postal?: number
  addressLine1?: string
  addressLine2?: string
  city: string
  country?: string
}

interface ISellerProfileInfo {
  image: string
  name: string
  boost: any
  verified: boolean
  userId: string
  location: any
  isLoading?: boolean
  activeModal: string | ''
  handleCloseModal: () => void
  handleEdit: (name: string) => void
  handleUpdateData: (field: string, value: string) => void
  stats?: {
    totalEarned: string
    rating: number
    jobs: number
  }
  address: IAddress
  isEdit: boolean
  hasProBadge: boolean
  showVerifiedBadge?: boolean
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
export default function SellerProfileCard({
  image,
  name,
  verified,
  userId,
  location,
  isLoading = false,
  activeModal,
  handleEdit,
  handleCloseModal,
  handleUpdateData,
  boost,
  stats = {
    totalEarned: '0',
    rating: 0,
    jobs: 0
  },
  address,
  isEdit,
  hasProBadge,
  showVerifiedBadge
}: ISellerProfileInfo) {
  const { push } = useRouter()
  const [startChat] = useAddDirectChatMutation()
  const { user } = useAuth()
  const handleChat = async () => {
    if (user?.verified) {
      await startChat(userId)
        .unwrap()
        .then((res: IChat) => {
          if (!res.lastMessage) {
            localStorage.setItem('tempChat', JSON.stringify(res))
            push(`/chat?id=${res.id}`)
          } else push(`/chat?id=${res.id}`)
        })
    } else {
      toast.error('Please verify your account first !')
      push('/buyer/settings?active=profile-verification')
    }
  }

  return (
    <div className="mt-10 w-full rounded-b-lg bg-transparent p-2 shadow-sm sm:p-4 lg:mt-0 lg:bg-white">
      <div className="flex flex-col items-center gap-6 md:flex-row">
        {/* Profile Image Section */}
        <div className="relative shrink-0">
          {isLoading ? (
            <div className="flex h-[100px] w-[100px] items-center justify-center rounded-lg bg-gray-300 dark:bg-gray-700">
              <svg
                className="h-10 w-10 text-gray-200 dark:text-gray-600"
                aria-hidden="true"
                xmlns="http://www.w3.org/2000/svg"
                fill="currentColor"
                viewBox="0 0 20 18"
              >
                <path d="M18 0H2a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V2a2 2 0 0 0-2-2Zm-5.5 4a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3Zm4.376 10.481A1 1 0 0 1 16 15H4a1 1 0 0 1-.895-1.447l3.5-7A1 1 0 0 1 7.468 6a.965.965 0 0 1 .9.5l2.775 4.757 1.546-1.887a1 1 0 0 1 1.618.1l2.541 4a1 1 0 0 1 .028 1.011Z" />
              </svg>
            </div>
          ) : (
            <div className="relative flex justify-center lg:justify-start">
              <div className="relative size-26 overflow-hidden rounded-lg">
                {/* Rotating gradient background */}
                {boost && Object.keys(boost).length > 0 && (
                  <div className="gradient-spinner animate-spin-slow absolute bg-[conic-gradient(#02958A,#FACC15,#FF5400,#02958A)]"></div>
                )}

                {/* Inner background */}
                <div className="bg-background absolute inset-1 z-1 rounded-md"></div>

                {/* Image */}
                <Image
                  src={buildImagePath(image) || '/images/avatar.png'}
                  alt="Profile Image"
                  width={100}
                  height={100}
                  className="absolute top-1/2 left-1/2 z-2 size-24 -translate-x-1/2 -translate-y-1/2 rounded-lg border object-cover shadow-sm"
                />
              </div>
              {isEdit && (
                <button
                  className="text-primary absolute right-[45%] -bottom-2 z-20 h-6 w-6 rounded-full p-1 sm:right-[40%] md:-right-2"
                  onClick={() => handleEdit('profile-image')}
                >
                  <Edit strokeWidth={2} fill="white" size={20} className="rounded-xs bg-white" />
                </button>
              )}
            </div>
          )}
        </div>

        {/* Profile Info Section */}
        <div className="flex min-w-full grow flex-col justify-between md:min-w-[350px]">
          {/* Name and Location */}
          <div>
            {isLoading ? (
              <div className="flex w-full animate-pulse flex-col items-start gap-2">
                <div className="h-6 w-32 rounded-full bg-slate-200"></div>
                <div className="h-4 w-48 rounded-full bg-slate-200"></div>
              </div>
            ) : (
              <>
                <div className="mb-1 flex items-center gap-2">
                  <h3 className="flex items-center gap-1 text-xl font-semibold">
                    {/* name */}
                    <div className="flex items-center gap-1.5">
                      {name}
                      {hasProBadge ? <ProButton /> : Boolean(showVerifiedBadge) ? <VerifiedBadge /> : ''}
                    </div>
                  </h3>
                  {/* {verified && (
                    <div className="text-primary">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path
                          d="M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22Z"
                          stroke="currentColor"
                          strokeWidth="2"
                        />
                        <path d="M8 12L10.5 14.5L16 9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </div>
                  )} */}
                  {isEdit && (
                    <button>
                      <Edit strokeWidth={2} fill="white" className="text-primary h-4 w-4" onClick={() => handleEdit('name')} />
                    </button>
                  )}
                </div>
                <div className="flex items-center gap-2 text-gray-500">
                  <p className="-ml-1 flex items-center gap-1 text-sm">
                    <span>
                      <MapPin className="size-5 text-green-600" />
                    </span>
                    {address?.city || ''}
                    {` `} {address?.city && '-'} {` `}
                    {address?.country || 'Nepal'}
                    {/* - {getLocalTime(address?.city || address?.country || 'Kathmandu')} Local time */}
                  </p>
                  {isEdit && (
                    <button onClick={() => handleEdit('timeAndLocation')}>
                      <Edit strokeWidth={2} fill="white" className="text-primary h-4 w-4" />
                    </button>
                  )}
                </div>
              </>
            )}
          </div>

          {/* Message Button */}
          {!isEdit && user?.user?.role?.name !== 'seller' && (
            <div className="mt-4 md:mt-2">
              <Button className="md:w-[180px]" onClick={() => handleChat()}>
                <svg width={16} height={16} viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path
                    d="M18.3334 5.83203L10.8584 10.582C10.6011 10.7432 10.3037 10.8287 10.0001 10.8287C9.69648 10.8287 9.39902 10.7432 9.14175 10.582L1.66675 5.83203M3.33341 3.33203H16.6667C17.5872 3.33203 18.3334 4.07822 18.3334 4.9987V14.9987C18.3334 15.9192 17.5872 16.6654 16.6667 16.6654H3.33341C2.41294 16.6654 1.66675 15.9192 1.66675 14.9987V4.9987C1.66675 4.07822 2.41294 3.33203 3.33341 3.33203Z"
                    stroke="white"
                    strokeWidth="1.67"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                Message
              </Button>
            </div>
          )}
        </div>

        {/* Stats Section */}
        <div className="mt-4 grid w-full grid-cols-3 gap-2 md:mt-0">
          <div className="flex w-full flex-col items-center justify-center rounded-lg bg-gray-100 p-3 text-center">
            <div className="text-sm font-semibold md:text-lg">
              NPR{' '}
              {isEdit
                ? Number(stats?.totalEarned) || 0
                : `${formatPrice(Number(stats?.totalEarned))} ${Number(stats?.totalEarned) >= 1000 ? '+' : ''}`}
            </div>
            <div className="text-center text-xs text-gray-500">Total Earnings</div>
          </div>
          <div className="flex flex-col items-center justify-center rounded-lg bg-gray-100 p-3">
            <div className="text-sm font-semibold md:text-lg">{stats?.rating}</div>
            <div className="text-xs text-gray-500">Rating</div>
          </div>
          <div className="flex flex-col items-center justify-center rounded-lg bg-gray-100 p-3">
            <div className="text-sm font-semibold md:text-lg">{stats?.jobs}</div>
            <div className="text-xs text-gray-500">Total Jobs</div>
          </div>
        </div>
      </div>

      {/* Modals */}
      <EditNameModal
        isOpen={activeModal === 'name'}
        onClose={handleCloseModal}
        currentName={name}
        onSave={title => handleUpdateData('name', title)}
      />
      <EditTimeAndLocationModal
        isOpen={activeModal === 'timeAndLocation'}
        onClose={handleCloseModal}
        currentLocation={location || ''}
        onSave={time => handleUpdateData('timeAndLocation', time)}
      />

      <EditProfileImgModal
        isOpen={activeModal === 'profile-image'}
        onClose={handleCloseModal}
        currentImage={image || ''}
        userId={userId}
        onSave={Image => handleUpdateData('name', Image)}
      />
    </div>
  )
}
