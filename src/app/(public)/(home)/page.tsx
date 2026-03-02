import fetchData from '@/lib/fetch'
import { IAllCategory } from '@/types'
import { cookies } from 'next/headers'
import BuyersSeller from './components/buyers-and-seller/BuyersSeller'
import HeroSection from './components/HeroSection'
import MobileAppV2 from './components/MovileAppV2'
import ProfessionalServices from './components/ProfessionalServices'
import Resources from './components/Resources'
import SearchFiltersSection from './components/SearchFiltersSection'
import WhyBest from './components/WhyBest'
import { Fragment } from 'react'

export default async function Home() {
  const cookieStore = await cookies()

  const [categoryRes, sellerRes] = await Promise.all([
    fetchData(`/category?where[featured]=true`, {
      method: 'GET',
      tags: ['categories']
    }),
    fetchData('/seller?homepage=true', {
      exHeader: {
        cookie: cookieStore.toString()
      },
      revalidate: 86400 // 1 day in seconds
    })
  ])
  const { data } = categoryRes
  const { data: sellerData } = sellerRes

  return (
    <Fragment>
      <HeroSection sellerData={sellerData} />
      <ProfessionalServices data={data as IAllCategory[]} />
      <SearchFiltersSection />
      <WhyBest />
      <BuyersSeller />
      <MobileAppV2 />
      {/* <CustomerReview /> */}
      {/* <WhyPeopleTrust /> */}
      <Resources />
    </Fragment>
  )
}
