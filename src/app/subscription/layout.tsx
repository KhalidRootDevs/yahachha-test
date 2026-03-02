import AdminHeader from '@/components/layout/admin/header'
import BuyerFooter from '@/components/layout/buyer/footer'
import BuyerHeader from '@/components/layout/buyer/header'
import SellerFooter from '@/components/layout/seller/footer'
import SellerHeader from '@/components/layout/seller/header'
import fetchData from '@/lib/fetch'
import { getCookie } from '@/lib/seterAndGeterCookies'
import { cookies } from 'next/headers'

export default async function SubscriptionLayout({ children }: { children: React.ReactNode }) {
  const cookieStore = await cookies()
  const getCookieFingerprint = await getCookie('fingerprint')

  const jsonResponse: any = await fetchData('/user/me', {
    exHeader: {
      cookie: cookieStore.toString(),
      fingerprint: getCookieFingerprint
    }
  })

  return (
    <div className="min-h-screen bg-[#F7F7F7]">
      {jsonResponse?.data?.user?.role?.name === 'seller' ? (
        <SellerHeader />
      ) : jsonResponse?.data?.user?.role?.name === 'admin' ? (
        <div className="py-5">
          <AdminHeader user={jsonResponse?.data?.user?.user} />
        </div>
      ) : (
        <BuyerHeader />
      )}
      <main className="">{children}</main>
      {jsonResponse?.data?.user?.role?.name === 'seller' ? <SellerFooter /> : <BuyerFooter />}
    </div>
  )
}
