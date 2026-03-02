import fetchData from '@/lib/fetch'
import { IAllCategory } from '@/types'
import { Metadata } from 'next'
import { cookies } from 'next/headers'
import ServiceBanner from './_components/ServiceBanner'
import ServiceCategories from './_components/ServiceCategories'
import { Fragment } from 'react'

export const metadata: Metadata = {
  alternates: {
    canonical: 'https://www.yahachha.com/services'
  }
}

export default async function ServicesPage() {
  const cookieStore = await cookies()

  const [categoryRes, sellerRes] = await Promise.all([
    fetchData(`/category`, {
      method: 'GET',
      revalidate: 60,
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
      <ServiceBanner data={data as IAllCategory[]} sellerData={sellerData as any[]} />
      <div className="mx-auto max-w-7xl px-4 py-5 md:py-8 lg:px-8 lg:py-10 xl:px-8 xl:py-12 2xl:px-0">
        <div className="space-y-6 md:space-y-8 lg:space-y-10 2xl:space-y-12">
          {(data as IAllCategory[])?.map(category => (
            <ServiceCategories id={category?.id} key={category?.id} title={category?.name} services={category?.subCategories} />
          ))}
        </div>
      </div>
    </Fragment>
  )
}
