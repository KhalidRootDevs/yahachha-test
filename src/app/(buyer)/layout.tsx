'use client'

import BuyerFooter from '@/components/layout/buyer/footer'
import BuyerHeader from '@/components/layout/buyer/header'
import GeolocationComponent from '@/components/shared/geoLocation/geolocation-component'
import FirstVisitCategorySelection from './first-visit-category-selection'

export default function BuyerLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="bg-[#F7F7F7]">
      <GeolocationComponent />
      <BuyerHeader />
      <main className="min-h-[calc(100vh-80px)]">{children}</main>
      <BuyerFooter />
      <FirstVisitCategorySelection />
    </div>
  )
}
