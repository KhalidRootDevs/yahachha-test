'use client'
import VerificationModal from '@/app/(auth)/verification/Verification'
import { MapProvider } from '@/app/(buyer)/buyer/job-post-create/map-components/map-provider'
import SearchFilter from '@/app/(seller)/seller/components/search-filter'
import ProfileCard from '@/components/shared/ProfileCard'
import { useAppSelector } from '@/hooks/use-store'
import { ICategory, IuserLocationTypeLocal } from '@/types'
import { useEffect, useState } from 'react'
import BannerSection from '../../../../../components/shared/banner/BannerSection'
import BidsCard from '../../components/bids-card'
import Jobs from './Jobs'

export default function HirePostHome({
  categories,
  userLatLong
}: {
  categories: ICategory | null
  userLatLong: IuserLocationTypeLocal | null
}) {
  const { user } = useAppSelector(state => state.auth)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [currentQuery, setCurrentQuery] = useState<any>({})
  useEffect(() => {
    if (!user?.user?.phoneVerified) {
      setIsModalOpen(false)
    }
  }, [])

  const activeSubPackage =
    Array.isArray(user?.sellerSubscriptions) && user?.sellerSubscriptions.length > 0
      ? user?.sellerSubscriptions
          .filter((subscription: any) => {
            const expiryTime = new Date(subscription.expiryDate).getTime()
            const currentTime = new Date().getTime()
            return expiryTime > currentTime
          })
          .reduce((a: any, b: any) => {
            const aPrice = a.subscription?.price ?? 0
            const bPrice = b.subscription?.price ?? 0
            return aPrice > bPrice ? a : b
          })
      : undefined
  const todayDate = new Date()
  const expiryDate = new Date(activeSubPackage?.expiryDate)
  const subDaysRemaining = Math.ceil((expiryDate.getTime() - todayDate.getTime()) / (1000 * 60 * 60 * 24)) || 0

  return (
    <MapProvider>
      <div className="grid grid-cols-12 gap-4 px-1 xl:px-0">
        <div className="col-span-12 hidden lg:col-span-4 lg:block xl:col-span-3">
          {/* <SideMenu onQueryChange={setCurrentQuery} /> */}
          <SearchFilter categories={categories} onQueryChange={setCurrentQuery} className="rounded-lg border bg-white shadow-sm" />
        </div>
        <div className="col-span-12 lg:col-span-8 xl:col-span-6">
          <BannerSection />

          {/* ==================job card =============== */}
          <Jobs currentQuery={currentQuery} setCurrentQuery={setCurrentQuery} categories={categories} userLatLong={userLatLong} />
        </div>
        <div className="sticky top-15 col-span-3 mb-4 hidden h-fit pt-5 xl:block">
          <ProfileCard className="bg-white" />
          <div>
            <BidsCard
              totalBids={user?.connects}
              subscriptionType={activeSubPackage?.subscription?.title}
              daysRemaining={subDaysRemaining > 0 ? subDaysRemaining : 0}
              subPackageLength={user?.sellerSubscriptions?.length}
              isFree={activeSubPackage?.subscription?.free}
            />
          </div>
        </div>
        <VerificationModal open={isModalOpen} onClose={() => setIsModalOpen(false)} />
      </div>
    </MapProvider>
  )
}
