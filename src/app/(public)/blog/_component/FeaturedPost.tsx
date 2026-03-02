import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/components/ui/carousel'
import { PublicRoute } from '@/routes/routes'
import Link from 'next/link'
import NewPostCard from './NewPostCard'

export default function FeaturedPost({ featuredPosts }: { featuredPosts: any }) {
  return featuredPosts?.length > 0 ? (
    <div className="relative">
      <h2 className="mb-6 flex text-center text-2xl font-bold text-gray-900 md:text-start md:text-xl">
        <span className="w-40">Featured Post</span> <span className="hidden w-full border-b-2 md:block"></span>
      </h2>
      <div className="h-full">
        <Carousel className="my-4 mb-14 w-full">
          <CarouselContent className="-ml-2 md:-ml-4">
            {featuredPosts?.map((post: any, index: number) => (
              <CarouselItem key={post.id} className="md:basis-1/3 md:pl-4 lg:basis-1/4">
                <Link href={PublicRoute.blogDetails(post.slug_id as string, post.slug as string)}>
                  <NewPostCard
                    id={post.id}
                    image={post.image}
                    title={post.title}
                    date={new Date(post.createdAt).toLocaleDateString()}
                    type="primary"
                  />
                </Link>
              </CarouselItem>
            ))}
          </CarouselContent>
          <CarouselPrevious className="left-2" />
          <CarouselNext className="right-2" />
        </Carousel>
      </div>
    </div>
  ) : (
    <></>
  )
}
