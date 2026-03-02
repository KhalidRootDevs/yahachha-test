'use client'

import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useEffect, useState } from 'react'

import { getHasActiveSubscription, getSubscriptionAccess } from '@/app/subscriptionAccess'
import CoverPhoto from '@/components/pages/shared/CoverPhoto'
import { cn } from '@/lib/utils'
import type { RootState } from '@/store'
import { useGetSingleSellersQuery } from '@/store/features/seller/sellerApi'
import { buildImagePath } from '@/utils/buildImagePath'
import { buyer_viewed_seller } from '@/utils/socket-info/buyerSellerProfileVisit'
import { useSocketNotificationAndSound } from '@/utils/socket-info/socket-notification-and-sound'
import { Briefcase, FolderOpen, Star, User } from 'lucide-react'
import { useRouter, useSearchParams } from 'next/navigation'
import { useSelector } from 'react-redux'
import AboutMe from './AboutMe'
import PortfolioSection from './PortfolioSection'
import ReviewsSection from './ReviewsSection'
import SellerProfileCard from './SellerProfileCard'
import WorkHistory from './WorkHistory'

export default function SellerProfileHome({ id }: { id?: string }) {
  const [activeModal, setActiveModal] = useState<string | null>(null)
  const { user }: any = useSelector((state: RootState) => state?.auth)
  const { data: sellerData, isLoading, refetch } = useGetSingleSellersQuery(id || user?.id, { skip: user?.id === undefined })
  const isEdit = Boolean(id ? false : user?.id)
  const searchParams = useSearchParams()
  const [activeTab, setActiveTab] = useState<'about' | 'workHistory' | 'portfolio' | 'reviews'>('about')
  const targetTab = searchParams.get('t')
  const subTab = searchParams.get('ac')
  const router = useRouter()
  const profileInform = {
    name: isEdit ? user?.user?.name : sellerData?.user?.name || '',
    coverPhoto: sellerData?.cover,
    avatar: isEdit ? user?.user?.avatar : sellerData?.user?.avatar || '',
    address: {
      city: sellerData?.user?.address?.city || '',
      country: sellerData?.user?.address?.country || ''
    }
  }
  // ==========notifimation get then refetch data=======
  useSocketNotificationAndSound(refetch)
  // ==========notifimation get then refetch data=======

  const handleEdit = (section: string) => {
    setActiveModal(section)
  }

  const handleCloseModal = () => {
    setActiveModal(null)
  }

  const handleUpdateData = (section: string, data: any) => {
    handleCloseModal()
  }

  // ============set selected tab function start================
  useEffect(() => {
    if (targetTab) {
      setActiveTab(targetTab as any)
    }
  }, [targetTab])
  useEffect(() => {
    if (!sellerData?.id) return
    buyer_viewed_seller(sellerData.id)
  }, [sellerData])

  const updateActiveTab = (tabName: 'about' | 'workHistory' | 'portfolio' | 'reviews') => {
    setActiveTab(tabName)
    router.push(`?t=${tabName}${subTab != null ? `&ac=${subTab}` : ''}`)
  }
  // =============set selected tab function end=================

  const boosted = sellerData?.boosts?.find((boost: any) => boost.status === 'active')
  const tabConfig = [
    {
      value: 'about',
      label: 'About',
      icon: User,
      gradient: 'from-[#023D54] to-[#02958A]'
    },
    {
      value: 'workHistory',
      label: 'Work History',
      icon: Briefcase,
      gradient: 'from-[#02958A] to-[#96DDA5]'
    },
    {
      value: 'portfolio',
      label: 'Portfolio',
      icon: FolderOpen,
      gradient: 'from-[#96DDA5] to-[#023D54]'
    },
    {
      value: 'reviews',
      label: 'Reviews',
      icon: Star,
      gradient: 'from-[#023D54] to-[#02958A]'
    }
  ]

  const proBadge = getSubscriptionAccess(sellerData?.sellerSubscriptions)?.proBadge
  const hasActiveSubscription = getHasActiveSubscription(sellerData?.sellerSubscriptions)
  return (
    <section className="mb-20 min-h-screen px-2 pb-5">
      <CoverPhoto
        src={buildImagePath(profileInform?.coverPhoto) || '/images/cover-images.jpg'}
        ownProfile={isEdit}
        coverPhotoPreviewClass={cn('object-cover', profileInform?.coverPhoto && 'object-contain')}
      />

      <div className="relative -mt-20 md:mt-0">
        <div className="">
          <div className="relative z-10">
            <SellerProfileCard
              boost={boosted}
              userId={(id && sellerData?.user?.seller?.id) || user?.id}
              activeModal={activeModal as string}
              handleCloseModal={handleCloseModal}
              handleUpdateData={handleUpdateData}
              handleEdit={handleEdit}
              name={profileInform?.name || ''}
              image={profileInform?.avatar || null}
              location={user?.user?.address}
              verified={sellerData?.verified}
              isLoading={isLoading}
              showVerifiedBadge={sellerData?.verified && hasActiveSubscription}
              stats={{
                totalEarned: sellerData?.totalEarned,
                rating: sellerData?.user?.rating_seller,
                jobs: sellerData?.totalJobs || 0
              }}
              address={{
                ...profileInform?.address
              }}
              isEdit={isEdit}
              hasProBadge={proBadge as boolean}
            />
          </div>

          <div className="mt-8">
            <Tabs value={activeTab} defaultValue={activeTab || 'about'} className="w-full">
              {/* Enhanced Tab Navigation */}
              <div className="relative mb-8">
                <TabsList className="relative grid w-full max-w-xl grid-cols-4 gap-1 rounded-2xl border border-gray-200/50 shadow-lg backdrop-blur-sm sm:gap-2">
                  {tabConfig.map(tab => {
                    const Icon = tab.icon
                    const isActive = activeTab === tab.value

                    return (
                      <TabsTrigger
                        key={tab.value}
                        value={tab.value}
                        onClick={() => updateActiveTab(tab.value as any)}
                        className={`relative flex items-center justify-center gap-2 rounded-xl px-4 text-sm font-medium transition-all duration-300 ${
                          isActive
                            ? `bg-linear-to-r ${tab.gradient} scale-105 text-white shadow-lg`
                            : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                        } `}
                      >
                        <Icon className={`h-4 w-4 ${isActive ? 'text-white' : 'text-gray-500'}`} />
                        <span className={`${isActive ? 'text-white' : ''} hidden whitespace-nowrap sm:inline`}>{tab.label}</span>
                        <span className={`${isActive ? 'text-white' : 'text-gray-500'} sm:hidden`}>{tab.label.split(' ')[0]}</span>

                        {/* Active indicator */}
                      </TabsTrigger>
                    )
                  })}
                </TabsList>
              </div>

              {/* Tab Content with Enhanced Styling */}
              <div className="relative">
                <TabsContent value="about" className="animate-in fade-in-50 mt-0 duration-300">
                  <div className="rounded-2xl bg-white/50 p-1 backdrop-blur-sm">
                    <AboutMe isEdit={isEdit} user={sellerData} isLoading={isLoading} activeModal={activeModal as string} />
                  </div>
                </TabsContent>

                <TabsContent value="workHistory" className="animate-in fade-in-50 mt-0 duration-300">
                  <div className="rounded-2xl bg-white/50 p-6 backdrop-blur-sm">
                    <div className="mb-6 flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-linear-to-r from-[#02958A] to-[#96DDA5]">
                        <Briefcase className="h-5 w-5 text-white" />
                      </div>
                      <h2 className="text-2xl font-bold text-gray-800">Work History</h2>
                    </div>
                    <WorkHistory userId={(id && sellerData?.user?.seller?.id) || user?.id} sellerData={sellerData} isEdit={isEdit} />
                  </div>
                </TabsContent>

                <TabsContent value="portfolio" className="animate-in fade-in-50 mt-0 duration-300">
                  <div className="rounded-2xl bg-white/50 p-6 backdrop-blur-sm">
                    <div className="mb-6 flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-linear-to-r from-[#96DDA5] to-[#023D54]">
                        <FolderOpen className="h-5 w-5 text-white" />
                      </div>
                      <h2 className="text-2xl font-bold text-gray-800">Portfolio</h2>
                    </div>
                    <PortfolioSection
                      userId={(id && sellerData?.user?.seller?.id) || user?.id}
                      isEdit={isEdit}
                      userInformation={{
                        name: profileInform?.name || '',
                        avatar: profileInform?.avatar || ''
                      }}
                    />
                  </div>
                </TabsContent>

                <TabsContent value="reviews" className="animate-in fade-in-50 mt-0 duration-300">
                  <div className="rounded-2xl bg-white/50 p-3 backdrop-blur-sm">
                    <div className="rounded-lg bg-linear-to-b from-[#E7F2F2] to-[#FFFFFF] p-5">
                      <div className="mb-6 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-linear-to-r from-[#023D54] to-[#02958A]">
                            <Star className="h-5 w-5 text-white" />
                          </div>
                          <h2 className="text-2xl font-bold text-gray-800">Client's Review</h2>
                        </div>
                        {/* <div className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg bg-[#02958A]/10 text-[#02958A] transition-colors hover:bg-[#02958A] hover:text-white">
                        <SquarePen className="h-5 w-5" />
                      </div> */}
                      </div>
                      <ReviewsSection userId={id ? sellerData?.user?.id : user?.user?.id} />
                    </div>
                  </div>
                </TabsContent>
              </div>
            </Tabs>
          </div>
        </div>
      </div>
    </section>
  )
}
