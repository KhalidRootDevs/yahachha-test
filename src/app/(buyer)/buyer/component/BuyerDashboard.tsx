'use client'

import SellerCard from '@/components/pages/seller/seller-card'
import BannerSection from '@/components/shared/banner/BannerSection'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/components/ui/carousel'
import { useAppSelector } from '@/hooks/use-store'
import { getUserLocationName } from '@/lib/utils'
import { useGetSellersQuery } from '@/store/features/seller/sellerApi'
import { Lightbulb, MessageSquare, PlusCircle } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import toast from 'react-hot-toast'

export default function BuyerDashboard({ baner }: { baner: any }) {
  const { data, isLoading } = useGetSellersQuery({ page: 1, limit: 10 })
  const { user } = useAppSelector(state => state.auth)
  const router = useRouter()

  // handlers:
  const handelVerification = () => {
    toast.error('Please Verify Your account first')
    router.push('buyer/settings?active=profile-verification')
  }
  return (
    <>
      <BannerSection bannerMe={baner} userType="buyer" />
      {/* Section one */}
      <div className="font-inter mt-10 mb-1 px-4 text-[18px] font-semibold text-[#18181B] sm:mb-0">Your Jobs</div>
      <div className="grid grid-cols-1 gap-4 px-4 py-4 md:grid-cols-2 lg:grid-cols-4 lg:py-6">
        {/* Post a new job */}
        <Card className="flex flex-col items-center justify-center p-6 text-center shadow-none">
          {user?.verified && user?.user?.phoneVerified ? (
            <Link href={'buyer/job-post-create'}>
              <PlusCircle strokeWidth={0.6} className="mb-4 h-10 w-10 text-gray-500" />
            </Link>
          ) : (
            <Link href={'/buyer/settings?active=profile-verification'}>
              <PlusCircle strokeWidth={0.6} className="mb-4 h-10 w-10 text-gray-500" />
            </Link>
          )}

          <h3 className="text-lg font-semibold">Post a New Job</h3>
          <p className="text-sm text-gray-500">
            {' '}
            Create a job post in minutes and start receiving proposals from verified Nepali freelancers.
          </p>
          {user?.verified && user?.user?.phoneVerified ? (
            <Link href={'buyer/job-post-create'}>
              <Button variant="outline" className="mt-4">
                Create a Job Post
              </Button>
            </Link>
          ) : (
            <Button onClick={() => handelVerification()} className="text-white">
              Create a Job Post
            </Button>
          )}
        </Card>

        {/* Pay with Confidence */}
        <Card className="p-6 shadow-none">
          <CardContent>
            <div className="mb-2 flex items-center gap-2">
              <Lightbulb className="h-5 w-5 text-gray-500" />
              <span className="text-sm font-semibold">Quick tip</span>
            </div>
            <h3 className="text-lg font-semibold">Pay with Confidence</h3>
            <p className="mt-2 text-sm text-gray-500">
              Your payments are always safe with Yaha Chha’s secure payment system. Funds are released only when the work is completed to
              your satisfaction
            </p>
            <a href="/refund-policy" className="mt-2 block text-sm text-blue-500">
              Learn more about payments
            </a>
          </CardContent>
        </Card>

        {/* Stay Safe */}
        <Card className="p-6 shadow-none">
          <CardContent>
            <div className="mb-2 flex items-center gap-2">
              <Lightbulb className="h-5 w-5 text-gray-500" />
              <span className="text-sm font-semibold">Quick tip</span>
            </div>
            <h3 className="text-lg font-semibold">Stay Safe on Yaha Chha</h3>
            <p className="mt-2 text-sm text-gray-500">
              {' '}
              Protect your privacy. Keep personal details secure and always use Yaha Chha’s platform for communication and payments.
            </p>
            <a href="/privacy-policy" className="mt-2 block text-sm text-blue-500">
              Learn more about safety
            </a>
          </CardContent>
        </Card>

        {/* Message and Hire */}
        <Card className="flex flex-col items-center justify-center p-6 text-center shadow-none">
          <MessageSquare className="mb-4 h-10 w-10 text-gray-500" />
          <h3 className="text-lg font-semibold">Message and Hire talent Directly</h3>
          <p className="text-sm text-gray-500">
            {' '}
            Easily connect with freelancers, chat in real time, and hire the right talent for your project.
          </p>
          <Link href={`/buyer/talent${getUserLocationName() ? `?location=${getUserLocationName()}` : ``}`}>
            <Button variant="outline" className="mt-4">
              Browse and Message Talents
            </Button>
          </Link>
        </Card>
      </div>

      {/* Section two */}
      {data?.docs?.length > 0 && (
        <>
          <div className="mt-10 mb-1 flex w-full items-center justify-between gap-1 px-4">
            <div className="font-inter w-full text-[18px] font-semibold text-[#18181B]">Find Experts as your project goal</div>
            <div className="flex justify-end">
              <Link
                href={`/buyer/talent${getUserLocationName() ? `?location=${getUserLocationName()}` : ``}`}
                className="bg-primary inline-flex w-[105px] items-center gap-2 rounded-md px-4 py-2 text-sm font-medium text-white shadow transition-colors"
              >
                View Talent
              </Link>
            </div>
          </div>
          <div className="px-4 pb-4">
            {isLoading ? (
              <div className="flex h-full w-full items-center justify-center gap-4">
                {ProfileCardShimmer()}
                <div className="hidden w-full sm:block">{ProfileCardShimmer()}</div>
                <div className="hidden w-full md:hidden lg:block">{ProfileCardShimmer()}</div>
                <div className="hidden w-full md:hidden xl:block">{ProfileCardShimmer()}</div>
              </div>
            ) : (
              <Carousel className="mx-auto mt-6 w-full">
                <CarouselContent className="-ml-1">
                  {/* <CarouselItem className="pl-1 md:basis-1/2 lg:basis-1/3">
                <Card className="bg-secondary flex h-full flex-col justify-between p-6 text-white shadow-none">
                  <div>
                    <h3 className="text-sm font-semibold">Guided tour</h3>
                    <p className="mt-2 text-lg font-semibold">Discover skilled professionals and hire with confidence for any project.</p>
                  </div>
                  <Button variant="default" className="mt-4">
                    Learn More
                  </Button>
                </Card>
              </CarouselItem> */}
                  {data?.docs?.map((item: any, index: number) => (
                    <CarouselItem key={index} className="h-auto px-2 md:basis-1/2 lg:basis-1/4">
                      <SellerCard data={item} index={index} />
                    </CarouselItem>
                  ))}
                </CarouselContent>
                <CarouselPrevious className={`left-0 mt-[5px] h-6 w-6 md:h-8 md:w-8 xl:left-[-40px]`} />
                <CarouselNext className={`right-0 mt-[5px] h-6 w-6 md:h-8 md:w-8 xl:right-[-40px]`} />
              </Carousel>
            )}
          </div>
        </>
      )}
    </>
  )
}

const ProfileCardShimmer = () => {
  return (
    <Card className="w-full p-6 shadow-none">
      <CardContent className="flex h-full w-full flex-col justify-between p-0">
        <div>
          <div className="flex items-center gap-3">
            <div className="shimmerWrapper h-10 w-10 overflow-hidden rounded-full bg-gray-200">
              <div className="shimmer-effect shimmer h-full w-full"></div>
            </div>
            <div className="flex-1">
              <div className="shimmerWrapper h-5 w-32 overflow-hidden rounded bg-gray-200">
                <div className="shimmer-effect shimmer h-full w-full"></div>
              </div>
              <div className="shimmerWrapper mt-1 h-4 w-20 overflow-hidden rounded bg-gray-200">
                <div className="shimmer-effect shimmer h-full w-full"></div>
              </div>
            </div>
          </div>

          <div className="shimmerWrapper mt-2 h-5 w-48 overflow-hidden rounded bg-gray-200">
            <div className="shimmer-effect shimmer h-full w-full"></div>
          </div>

          <div className="mt-1 flex items-center justify-between gap-1">
            <div className="shimmerWrapper h-4 w-24 overflow-hidden rounded bg-gray-200">
              <div className="shimmer-effect shimmer h-full w-full"></div>
            </div>
            <div className="shimmerWrapper h-4 w-16 overflow-hidden rounded bg-gray-200">
              <div className="shimmer-effect shimmer h-full w-full"></div>
            </div>
            <div className="shimmerWrapper h-4 w-10 overflow-hidden rounded bg-gray-200">
              <div className="shimmer-effect shimmer h-full w-full"></div>
            </div>
          </div>

          <div className="shimmerWrapper mt-2 h-4 w-full overflow-hidden rounded bg-gray-200">
            <div className="shimmer-effect shimmer h-full w-full"></div>
          </div>

          <div className="shimmerWrapper mt-4 h-9 w-full overflow-hidden rounded bg-gray-200">
            <div className="shimmer-effect shimmer h-full w-full"></div>
          </div>
        </div>
        <div className="shimmerWrapper mt-2 h-5 w-48 overflow-hidden rounded bg-gray-200">
          <div className="shimmer-effect shimmer h-full w-full"></div>
        </div>
      </CardContent>
    </Card>
  )
}
