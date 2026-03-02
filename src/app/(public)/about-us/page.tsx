import { Metadata } from 'next'
import AboutHome from './_components/AboutHome'
import TopSection from './_components/TopSection'

export const metadata: Metadata = {
  alternates: {
    canonical: 'https://www.yahachha.com/about-us'
  }
}

export default function Page() {
  return (
    <div className="pt-0 pb-10 lg:pt-5 lg:pb-16 2xl:pt-10">
      <TopSection />

      {/* AboutHome component */}
      <div className="mx-auto mt-0 max-w-(--breakpoint-xl) px-4 md:mt-12 lg:mt-8 xl:mt-10">
        <AboutHome />
      </div>
    </div>
  )
}
