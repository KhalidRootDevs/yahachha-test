'use client'

import ImageHandle from '@/components/shared/ImageHandle'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { useDebounce } from '@/hooks/useDebounce'
import { cn } from '@/lib/utils'
import { PublicRoute } from '@/routes/routes'
import { useGetBlogsSearchQuery } from '@/store/features/blog/blogApi'
import { buildImagePath } from '@/utils/buildImagePath'
import { Search, User, X } from 'lucide-react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import AllPost from './AllPost'
import FeaturedPost from './FeaturedPost'
import NewPost from './NewPost'
import { SearchResultShimmer } from './shimmer'

// Type Definitions
interface Author {
  name: string
  avatar: string | null
}

interface BlogPost {
  id: string
  slug_id: string
  slug: string
  title: string
  image: string
  content: string
  featured: boolean
  published: boolean
  visible: boolean
  createdAt: string
  authorId: string
  author: Author
}

interface BlogPageProps {
  newPosts: BlogPost[]
  allPosts: BlogPost[]
  featuredPosts: BlogPost[]
}

// Utility to strip HTML
const stripHtml = (html: string) => {
  if (typeof window === 'undefined') return html
  const tmp = document.createElement('DIV')
  tmp.innerHTML = html
  return tmp.textContent || tmp.innerText || ''
}

export default function BlogPage({ newPosts = [], allPosts = [], featuredPosts = [] }: BlogPageProps) {
  const [searchBlog, setSearchBlog] = useState('')
  const debouncedSearch = useDebounce(searchBlog, 500)
  const router = useRouter()
  const searchParams = useSearchParams()

  const [activeCategory, setActiveCategory] = useState<{ id: string; name: string } | null>(null)
  const [activeTag, setActiveTag] = useState<{ id: string; name: string } | null>(null)
  const [page, setPage] = useState(1)
  const [accumulatedPosts, setAccumulatedPosts] = useState<BlogPost[]>([])
  const [totalDocs, setTotalDocs] = useState<number>(0)
  const sentinelRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    const categoryId = searchParams.get('category')
    const categoryName = searchParams.get('categoryName')
    const tagId = searchParams.get('tag')
    const tagName = searchParams.get('tagName')

    if (categoryId && categoryName) {
      setActiveCategory({ id: categoryId, name: categoryName })
    }
    if (tagId && tagName) {
      setActiveTag({ id: tagId, name: tagName })
    }
  }, [searchParams])

  const searchQuery = useMemo(() => {
    const query: any = { limit: 12 }

    if (debouncedSearch?.trim()) {
      query.search = debouncedSearch
    }

    if (activeCategory) {
      query.categories = activeCategory.id
    }

    if (activeTag) {
      query.tags = activeTag.name
    }

    query.page = page

    return query
  }, [debouncedSearch, activeCategory, activeTag, page])

  const shouldSkipSearch = !debouncedSearch?.trim() && !activeCategory && !activeTag

  const showResults = useMemo(
    () => debouncedSearch?.trim()?.length > 0 || activeCategory || activeTag,
    [debouncedSearch, activeCategory, activeTag]
  )

  const { data: searchData = {}, isLoading: isSearchLoading } = useGetBlogsSearchQuery(searchQuery, {
    skip: shouldSkipSearch
  })

  // Reset pagination when filters or search change
  useEffect(() => {
    setPage(1)
    setAccumulatedPosts([])
    setTotalDocs(0)
  }, [debouncedSearch, activeCategory?.id, activeTag?.name])

  // Accumulate paginated results
  useEffect(() => {
    if (!searchData) return
    const docs: BlogPost[] = (searchData as any)?.docs || []
    const incomingTotal: number | undefined = (searchData as any)?.totalDocs
    if (typeof incomingTotal === 'number') setTotalDocs(incomingTotal)

    if (page === 1) {
      setAccumulatedPosts(docs)
      return
    }

    if (docs?.length) {
      setAccumulatedPosts(prev => {
        const existingIds = new Set(prev.map(p => p.id))
        const merged = [...prev]
        for (const post of docs) {
          if (!existingIds.has(post.id)) merged.push(post)
        }
        return merged
      })
    }
  }, [page])

  const hasMore = useMemo(() => {
    if (!showResults) return false
    if (isSearchLoading && page === 1) return false
    const total = (searchData as any)?.totalDocs ?? totalDocs ?? 0
    return accumulatedPosts.length < total
  }, [accumulatedPosts.length, (searchData as any)?.totalDocs, totalDocs, showResults, isSearchLoading, page])

  // Intersection Observer for infinite scrolling
  useEffect(() => {
    if (!showResults) return
    const sentinel = sentinelRef.current
    if (!sentinel) return

    const observer = new IntersectionObserver(entries => {
      const first = entries[0]
      if (first.isIntersecting && !isSearchLoading && hasMore) {
        setPage(prev => prev + 1)
      }
    })

    observer.observe(sentinel)
    return () => {
      observer.disconnect()
    }
  }, [showResults, isSearchLoading, hasMore])

  const clearSearch = useCallback(() => {
    setSearchBlog('')
    setActiveCategory(null)
    setActiveTag(null)
    router.push('/blog')
  }, [])

  const getFilterDisplayText = () => {
    const filters = []
    if (debouncedSearch?.trim()) filters.push(`"${debouncedSearch}"`)
    if (activeCategory) filters.push(`Category: ${activeCategory.name}`)
    if (activeTag) filters.push(`Tag: ${activeTag.name}`)
    return filters.join(', ')
  }

  return (
    <div className="bg-white">
      {/* Header */}
      <div className="px-1 py-2 md:px-4 md:py-6 lg:py-10 2xl:py-12">
        <div className="mx-auto max-w-(--breakpoint-xl) px-4 py-6 text-center">
          <h1 className="mb-2 text-2xl font-bold text-gray-900 md:mb-4 md:text-4xl">Discover our latest news</h1>
          <p className="mx-auto mb-4 max-w-2xl text-base text-gray-600 md:mb-6 lg:mb-8">
            Our blog delivers expert tips, industry news, and inspiring stories to help you land your next opportunity and grow your career.
          </p>

          {/* Search Bar */}
          <div className="mx-auto flex max-w-md gap-2">
            <div className="relative flex-1">
              <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <Input
                type="text"
                placeholder="Search here"
                value={searchBlog}
                onChange={e => setSearchBlog(e.target.value)}
                className="rounded-md border border-gray-300 py-2 pr-4 pl-10"
              />
            </div>
            <Button type="submit" className="rounded-md bg-teal-600 px-6 hover:bg-teal-700">
              Search
            </Button>
          </div>

          {(activeCategory || activeTag) && (
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              {activeCategory && (
                <div className="bg-primary/10 flex items-center gap-1 rounded-full px-3 py-1 text-sm">
                  <span className="text-primary font-medium">Category: {activeCategory.name}</span>
                  <button
                    onClick={() => {
                      setActiveCategory(null)
                      const newParams = new URLSearchParams(searchParams)
                      newParams.delete('category')
                      newParams.delete('categoryName')
                      router.push(`/blog?${newParams.toString()}`)
                    }}
                    className="text-primary hover:text-primary/80 ml-1"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              )}
              {activeTag && (
                <div className="bg-secondary/10 flex items-center gap-1 rounded-full px-3 py-1 text-sm">
                  <span className="text-secondary font-medium">Tag: {activeTag.name}</span>
                  <button
                    onClick={() => {
                      setActiveTag(null)
                      const newParams = new URLSearchParams(searchParams)
                      newParams.delete('tag')
                      newParams.delete('tagName')
                      router.push(`/blog?${newParams.toString()}`)
                    }}
                    className="text-secondary hover:text-secondary/80 ml-1"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              )}
            </div>
          )}

          {showResults && (
            <div className="mt-4">
              <Button variant="outline" onClick={clearSearch} className="bg-transparent text-sm">
                Clear All Filters
              </Button>
            </div>
          )}
        </div>
      </div>

      <div className="mx-auto max-w-(--breakpoint-xl) px-4">
        {/* Conditional Rendering */}
        {showResults ? (
          <div className="mb-8">
            <div className="mb-6">
              <h2 className="mb-2 text-2xl font-bold text-gray-900">
                {searchBlog?.trim() ? `Search Results for ${getFilterDisplayText()}` : `Filtered Results: ${getFilterDisplayText()}`}
              </h2>
              <p className="text-gray-600">
                {isSearchLoading ? 'Searching...' : `Found ${searchData?.totalDocs} result${searchData?.totalDocs !== 1 ? 's' : ''}`}
              </p>
            </div>

            {/* Search Loading */}
            {isSearchLoading ? (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="animate-fade-in" style={{ animationDelay: `${i * 100}ms`, animationFillMode: 'both' }}>
                    <SearchResultShimmer />
                  </div>
                ))}
              </div>
            ) : (searchData as any)?.totalDocs > 0 ? (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {accumulatedPosts?.map((post: BlogPost) => (
                  <BlogCard key={post?.id} post={post} />
                ))}
                {hasMore && (
                  <div ref={sentinelRef} className="col-span-full grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {[...Array(6)].map((_, i) => (
                      <div key={i} className="animate-fade-in" style={{ animationDelay: `${i * 100}ms`, animationFillMode: 'both' }}>
                        <SearchResultShimmer />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="py-12 text-center">
                <div className="mx-auto mb-4 flex h-24 w-24 items-center justify-center rounded-full bg-gray-100">
                  <Search className="h-8 w-8 text-gray-400" />
                </div>
                <h3 className="mb-2 text-lg font-semibold text-gray-900">No results found</h3>
                <p className="mb-4 text-gray-600">
                  We couldn't find any posts matching {getFilterDisplayText()}. Try different keywords or filters.
                </p>
                <Button onClick={clearSearch} variant="outline">
                  Clear All Filters
                </Button>
              </div>
            )}
          </div>
        ) : (
          <>
            {newPosts?.length > 0 && <NewPost newPosts={newPosts} />}
            {allPosts?.length > 0 && <AllPost newAndAllBlog={allPosts} />}
            <FeaturedPost featuredPosts={featuredPosts} />
          </>
        )}
      </div>
    </div>
  )
}

// Search Result Card Component
const BlogCard = ({ post }: { post: BlogPost }) => (
  <Card className="cursor-pointer overflow-hidden transition-shadow hover:shadow-lg">
    <Link
      href={PublicRoute.blogDetails(post.slug_id as string, post.slug as string)}
      key={post.id}
      style={{
        animationDelay: `${300}ms`,
        animationFillMode: 'both'
      }}
      className={cn(`animate-in fade-in blog transform gap-3 transition-all duration-500 ease-out hover:scale-[1.02]`)}
    >
      <div className="relative aspect-video overflow-hidden">
        <ImageHandle
          imageUrl={buildImagePath(post.image)}
          alt={post.title}
          defaultImageUrl="/placeholder.svg"
          className="object-cover transition-transform duration-300 hover:scale-105"
        />
        {/* <Image
          src={buildImagePath(post.image) || "/placeholder.svg"}
          alt={post.title}
          fill
          className="object-cover transition-transform duration-300 hover:scale-105"
        /> */}
      </div>
      <CardContent className="p-4">
        <h3 className="mb-2 line-clamp-2 text-lg font-semibold text-gray-900">{post.title}</h3>
        <p className="mb-3 line-clamp-3 text-sm text-gray-600">{stripHtml(post.content)}</p>
        <div className="flex items-center gap-2 text-sm text-gray-500">
          <div className="flex items-center gap-1">
            {post.author.avatar ? (
              // <Image
              //   src={post.author.avatar || "/placeholder.svg"}
              //   alt={post.author.name}
              //   width={20}
              //   height={20}
              //   className="rounded-full"
              // />
              <ImageHandle
                imageUrl={buildImagePath(post.author.avatar)}
                alt={post.author.name}
                defaultImageUrl="/placeholder.svg"
                className="rounded-full"
              />
            ) : (
              <User className="h-4 w-4" />
            )}
            <span>{post.author.name}</span>
          </div>
          <span>•</span>
          <span>{new Date(post.createdAt).toLocaleDateString()}</span>
        </div>
      </CardContent>
    </Link>
  </Card>
)
