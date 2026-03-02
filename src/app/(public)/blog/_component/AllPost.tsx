'use client'

import HtmlView from '@/components/shared/html-view/HtmlView'
import { Button } from '@/components/ui/button'
import { PublicRoute } from '@/routes/routes'
import { useGetBlogsWebQuery } from '@/store/features/blog/blogApi'
import { buildImagePath } from '@/utils/buildImagePath'
import { Loader2, Share2 } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import NewPostCard from './NewPostCard'
import PublishedJob from '@/app/(buyer)/buyer/job-post/_components/allJob/PublishedJob'

interface Author {
  name: string
  avatar: string
}

interface Post {
  slug_id: string
  slug: string
  id: string
  title: string
  image: string
  content: string
  createdAt: string
  author: Author
}

export interface NewAndAllBlog {
  docs: Post[]
  totalDocs: number
  limit: number
  page: number
  totalPages: number
  hasNextPage: boolean
  nextPage: number | null
  hasPrevPage: boolean
  prevPage: number | null
}

export default function AllPost({ newAndAllBlog }: any) {
  const [blogData, setBlogData] = useState<Post[]>(newAndAllBlog || [])
  const [page, setPage] = useState<number>(1)
  const [isLoadingMore, setIsLoadingMore] = useState(false)
  const [newPostsCount, setNewPostsCount] = useState(0)

  const { data: fetchedData, isLoading } = useGetBlogsWebQuery({
    featured: false,
    published: true,
    page,
    limit: 6
  })

  useEffect(() => {
    if (fetchedData?.blogs && page !== 1) {
      setIsLoadingMore(true)
      // Simulate loading delay for smooth animation
      setTimeout(() => {
        setBlogData(prev => {
          const newPosts = fetchedData?.blogs.docs || []
          setNewPostsCount(newPosts?.length)
          return [...prev, ...newPosts]
        })
        setIsLoadingMore(false)
      }, 500)
    }
  }, [fetchedData, page])

  const handleLoadMore = () => {
    if (fetchedData?.blogs?.hasNextPage && !isLoadingMore) {
      setPage(prev => prev + 1)
    }
  }

  const allPosts = blogData.slice(0, 4 * page)
  const sidebarPosts = blogData.slice(4 * page, 6 * page)

  return (
    <>
      <h2 className="mb-6 flex text-center text-2xl font-bold text-gray-900 md:text-start md:text-xl">
        <span className="w-40 md:w-20">All Post</span>
        <span className="block w-full border-b-2"></span>
      </h2>

      <section className="mb-12">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          <div className="flex flex-col justify-between space-y-4 lg:col-span-2">
            {allPosts.map((post, index) => (
              <Link
                href={PublicRoute.blogDetails(post.slug_id as string, post.slug as string)}
                key={post.id}
                className={`animate-in fade-in slide-in-from-bottom-4 mt-3 mb-3 flex transform gap-4 border-b-2 pb-3 transition-all duration-500 ease-out hover:scale-[1.02] hover:bg-gray-50/50 hover:shadow-md`}
                style={{
                  animationDelay: `${index * 100}ms`,
                  animationFillMode: 'both'
                }}
              >
                <div className="relative aspect-4/5 w-24 shrink-0 overflow-hidden rounded-md">
                  <Image
                    src={buildImagePath(post.image) || '/placeholder.svg'}
                    alt={post.title}
                    width={120}
                    height={120}
                    className="h-full w-full object-cover transition-transform duration-300 hover:scale-110"
                  />
                </div>
                <div className="flex-1">
                  <div className="mb-1 text-xs text-gray-500 transition-colors duration-200">
                    {new Date(post.createdAt).toLocaleDateString()}
                  </div>
                  <h3 className="mb-1 text-base font-semibold transition-colors duration-200 hover:text-blue-600">{post.title}</h3>
                  <p className="mb-2 line-clamp-2 text-sm text-gray-600 transition-colors duration-200">
                    {' '}
                    <HtmlView content={post.content.slice(0, 100)} />
                    ...
                  </p>
                  <button className="hidden items-center text-xs text-gray-500 transition-all duration-200 hover:scale-105 hover:text-blue-600">
                    <Share2 className="mr-1 h-3 w-3 transition-transform duration-200" />
                    Share
                  </button>
                </div>
              </Link>
            ))}

            {/* Loading skeleton for new posts */}
            {isLoadingMore && (
              <div className="space-y-4">
                {[...Array(4)].map((_, index) => (
                  <div key={`skeleton-${index}`} className="mt-3 mb-3 flex animate-pulse gap-4 border-b-2 pb-3">
                    <div className="h-24 w-24 rounded-md bg-gray-200"></div>
                    <div className="flex-1 space-y-2">
                      <div className="h-3 w-20 rounded bg-gray-200"></div>
                      <div className="h-4 w-3/4 rounded bg-gray-200"></div>
                      <div className="h-3 w-full rounded bg-gray-200"></div>
                      <div className="h-3 w-16 rounded bg-gray-200"></div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="hidden grid-cols-2 gap-1.5 lg:grid lg:grid-cols-1 lg:gap-0 lg:space-y-4">
            {sidebarPosts.map((post, index) => (
              <div
                key={post.id}
                className={`animate-in fade-in slide-in-from-right-4 transform transition-all duration-500 ease-out hover:scale-105`}
                style={{
                  animationDelay: `${(index + allPosts?.length) * 100}ms`,
                  animationFillMode: 'both'
                }}
              >
                <Link href={PublicRoute.blogDetails(post.slug_id as string, post.slug as string)}>
                  <NewPostCard
                    id={post.id}
                    image={post.image}
                    title={post.title}
                    date={new Date(post.createdAt).toLocaleDateString()}
                    type="secondary"
                  />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {fetchedData?.blogs?.hasNextPage && (
        <div className="mb-6 text-center">
          <Button
            variant="outline"
            className={`transform rounded-md border border-gray-300 px-8 py-2 text-sm transition-all duration-300 ease-out hover:scale-105 hover:border-blue-400 hover:shadow-lg disabled:transform-none disabled:cursor-not-allowed disabled:opacity-50 ${isLoadingMore ? 'animate-pulse' : ''} `}
            onClick={handleLoadMore}
            disabled={isLoading || isLoadingMore}
          >
            {isLoadingMore ? (
              <div className="flex items-center space-x-2">
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Loading...</span>
              </div>
            ) : (
              'Load More'
            )}
          </Button>
        </div>
      )}

      {/* Success indicator for newly loaded posts */}
      {newPostsCount > 0 && !isLoadingMore && (
        <div className="fixed right-4 bottom-4 z-50">
          <div className="animate-in fade-in slide-in-from-bottom-2 rounded-lg bg-green-500 px-4 py-2 text-white shadow-lg duration-500">
            <div className="flex items-center space-x-2">
              <div className="h-2 w-2 animate-pulse rounded-full bg-white"></div>
              <span className="text-sm font-medium">{newPostsCount} new posts loaded!</span>
            </div>
          </div>
        </div>
      )}

      <style jsx>{`
        @keyframes fade-in {
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
          }
        }

        @keyframes slide-in-from-bottom-4 {
          from {
            transform: translateY(1rem);
            opacity: 0;
          }
          to {
            transform: translateY(0);
            opacity: 1;
          }
        }

        @keyframes slide-in-from-right-4 {
          from {
            transform: translateX(1rem);
            opacity: 0;
          }
          to {
            transform: translateX(0);
            opacity: 1;
          }
        }

        @keyframes slide-in-from-bottom-2 {
          from {
            transform: translateY(0.5rem);
            opacity: 0;
          }
          to {
            transform: translateY(0);
            opacity: 1;
          }
        }

        .animate-in {
          animation-duration: 0.5s;
          animation-timing-function: ease-out;
          animation-fill-mode: both;
        }

        .fade-in {
          animation-name: fade-in;
        }

        .slide-in-from-bottom-4 {
          animation-name: slide-in-from-bottom-4;
        }

        .slide-in-from-right-4 {
          animation-name: slide-in-from-right-4;
        }

        .slide-in-from-bottom-2 {
          animation-name: slide-in-from-bottom-2;
        }
      `}</style>
    </>
  )
}
