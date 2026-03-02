import SellerFooter from '@/components/layout/seller/footer'
import SellerHeader from '@/components/layout/seller/header'
import GeolocationComponent from '@/components/shared/geoLocation/geolocation-component'

export default function SellerLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="bg-[rgb(247,247,247)]">
      <GeolocationComponent />
      <SellerHeader />
      <main className="mx-auto min-h-screen max-w-7xl grow">{children}</main>
      <SellerFooter />
    </div>
  )
}
