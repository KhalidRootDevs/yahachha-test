import fetchData from '@/lib/fetch'
import { cookies } from 'next/headers'
import Buyers from './Buyers'
import Seller from './Seller'

export default async function BuyersSeller() {
  const cookieStore = await cookies()
  const [projectData, SellerData]: any = await Promise.all([
    fetchData('/project?limit=4', {
      exHeader: {
        cookie: cookieStore.toString()
      },
      revalidate: 86400 // 1 day in seconds
    }),

    fetchData('/seller?homepage=true', {
      exHeader: {
        cookie: cookieStore.toString()
      },
      revalidate: 86400 // 1 day in seconds
    })
  ])

  return (
    <div className="bg-[url('/images/buyer-seller.webp')] bg-contain bg-center bg-no-repeat lg:px-0">
      <div className="mx-auto max-w-7xl overflow-hidden px-4 lg:overflow-visible lg:px-0 xl:px-10 2xl:px-0">
        <Buyers projectData={projectData.data} />
        <Seller sellerData={SellerData?.data || []} />
      </div>
    </div>
  )
}
