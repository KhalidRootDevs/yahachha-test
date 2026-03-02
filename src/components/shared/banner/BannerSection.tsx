import { Carousel, CarouselContent, CarouselDots, CarouselItem } from '@/components/ui/carousel'
import { useGetUserBannerQuery } from '@/store/features/banner/bannerApi'
import { IBanner } from '@/types'
import BannerPreview from './BannerPreview'

export default function BannerSection({ bannerMe, userType = 'all' }: { bannerMe?: any; userType?: 'seller' | 'buyer' | 'all' }) {
  const { data, isLoading, isError } = useGetUserBannerQuery({})
  const bannerMeData = bannerMe ? bannerMe : data
  if (isError || !bannerMeData || bannerMeData.length === 0) {
    return null
  }

  return data?.length != 0 ? (
    <div className="rounded-2xl px-2 lg:px-5">
      {isLoading ? (
        <div className="relative mt-5 overflow-hidden rounded-lg">
          <div className="h-[150px] w-full bg-gray-200">
            <div className="shimmer-effect h-full w-full"></div>
          </div>
          <div className="absolute inset-0 z-10 flex items-center justify-center">
            <div className="h-8 w-3/4 rounded-md bg-gray-200">
              <div className="shimmer-effect h-full w-full rounded-md"></div>
            </div>
          </div>
        </div>
      ) : (
        <Carousel className="my-4 w-full" autoplayDelay={5000}>
          <CarouselContent>
            {bannerMeData.map((item: IBanner) => (
              <CarouselItem key={item.id}>
                <BannerPreview {...item} userType={userType} />
              </CarouselItem>
            ))}
          </CarouselContent>
          <CarouselDots autoplayDelay={5000} />
        </Carousel>
      )}
    </div>
  ) : null
}
