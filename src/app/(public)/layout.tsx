import AdminHeader from '@/components/layout/admin/header'
import BuyerFooter from '@/components/layout/buyer/footer'
import BuyerHeader from '@/components/layout/buyer/header'
// import BuyerHeader from '@/components/layout/buyer/header'
import ClientFooter from '@/components/layout/client/footer'
import ClientHeader from '@/components/layout/client/header'
import SellerFooter from '@/components/layout/seller/footer'
import SellerHeader from '@/components/layout/seller/header'
import fetchData from '@/lib/fetch'
import { getCookie } from '@/lib/seterAndGeterCookies'

import { cookies } from 'next/headers'

export default async function layout({ children }: { children: React.ReactNode }) {
  const cookieStore = await cookies()
  const getCookieFingerprint = await getCookie('fingerprint')

  const jsonResponse: any = await fetchData('/user/me', {
    exHeader: {
      cookie: cookieStore.toString(),
      fingerprint: getCookieFingerprint
    }
  })
  return (
    <div style={{ backgroundPosition: 'top' }} className="flex min-h-screen flex-col">
      {jsonResponse?.data?.user?.role?.name === 'seller' ? (
        <SellerHeader /> // header
      ) : jsonResponse?.data?.user?.role?.name === 'admin' ? (
        <div className="py-5">
          <AdminHeader user={jsonResponse?.data?.user?.user} />
        </div>
      ) : jsonResponse?.data?.user?.role?.name === 'buyer' ? (
        <BuyerHeader />
      ) : (
        <ClientHeader />
      )}
      <main className="grow">{children}</main>
      {jsonResponse?.data?.user?.role?.name === 'seller' ? (
        <SellerFooter />
      ) : jsonResponse?.data?.user?.role?.name === 'buyer' ? (
        <BuyerFooter />
      ) : (
        <ClientFooter />
      )}
    </div>
  )
}
