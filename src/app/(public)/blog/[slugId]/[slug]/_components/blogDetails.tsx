'use client'

import HtmlView from '@/components/shared/html-view/HtmlView'
import SocialShare from '@/components/shared/SocialShare'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { cn, formatRelativeTime } from '@/lib/utils'
import { PublicRoute } from '@/routes/routes'
import { buildImagePath } from '@/utils/buildImagePath'
import { Calendar, Clock, FolderOpen, Tag } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useMemo, useRef, useState } from 'react'

export interface BlogProps {
  id: string
  slug_id: string
  slug: string
  title: string
  image: string
  content: string
  createdAt: string
  author: {
    name: string
    avatar: string | null
  }
  blog_category?: Array<{
    category: {
      id: string
      name: string
    }
  }>
  blog_tag?: Array<{
    tag: {
      id: string
      name: string
    }
  }>
}

interface BlogDetailsProps {
  blog: BlogProps
  featuredBlog: BlogProps
  relatedBlogs: BlogProps[]
}

function generateIdsFromHtml(html: string) {
  const parser = new DOMParser()
  const doc = parser.parseFromString(html, 'text/html')

  doc.querySelectorAll('h2, h3, h4').forEach(el => {
    if (!el.id && el.textContent) {
      el.id = el.textContent
        .toLowerCase()
        .replace(/\s+/g, '-')
        .replace(/[^\\w-]+/g, '')
    }
  })

  return doc.body.innerHTML
}

export default function BlogDetails({ data }: { data: BlogDetailsProps }) {
  const [headings, setHeadings] = useState<{ id: string; text: string }[]>([])
  const router = useRouter()

  const contentRef = useRef<HTMLDivElement | null>(null)

  const processedContent = useMemo(() => generateIdsFromHtml(data?.blog?.content || ''), [data?.blog?.content])

  useEffect(() => {
    const parser = new DOMParser()
    const doc = parser.parseFromString(processedContent, 'text/html')
    const els = Array.from(doc.querySelectorAll('h2, h3, h4 '))
    setHeadings(els.map(el => ({ id: el.id, text: el.textContent || '' })))
  }, [processedContent])

  const handleCategoryClick = (categoryId: string, categoryName: string) => {
    // Navigate to blog page with category filter
    const searchParams = new URLSearchParams()
    searchParams.set('category', categoryId)
    searchParams.set('categoryName', categoryName)
    router.push(`/blog?${searchParams.toString()}`)
  }

  const handleTagClick = (tagId: string, tagName: string) => {
    // Navigate to blog page with tag filter
    const searchParams = new URLSearchParams()
    searchParams.set('tag', tagId)
    searchParams.set('tagName', tagName)
    router.push(`/blog?${searchParams.toString()}`)
  }

  return (
    <div className="mx-auto max-w-(--breakpoint-xl) scroll-smooth py-6">
      {/* Hero Section */}
      <div className="relative mx-4 h-75 overflow-hidden rounded-2xl md:h-100">
        <Image src={buildImagePath(data?.blog?.image) || ''} alt="AI Technology Background" fill className="object-cover" priority />
        <div className="absolute inset-0 bg-black/40" />
        <div className="absolute inset-0 flex flex-col justify-end p-4 md:p-12">
          <div className="max-w-4xl">
            <h1 className="mb-4 text-xl leading-[125%] font-semibold tracking-normal text-white sm:text-[32px]">{data?.blog?.title}</h1>
            <div className="flex items-center gap-1 text-white/90 sm:gap-4">
              <div className="flex items-center gap-2 rounded-full px-2 py-1 backdrop-blur-sm">
                <Avatar className="h-7 w-7 sm:h-8 sm:w-8">
                  <AvatarImage src={buildImagePath(data.blog?.author?.avatar || '')} />
                  <AvatarFallback>{data?.blog?.author?.name ? data.blog.author.name?.charAt?.(0).toUpperCase() : ''}</AvatarFallback>
                </Avatar>
                <span className="text-sm">{data?.blog?.author?.name}</span>
              </div>
              <div className="flex items-center gap-1 rounded-full px-2 py-1 backdrop-blur-sm">
                <Calendar className="h-4 w-4" />
                <span className="text-sm">
                  {new Date(data?.blog?.createdAt).toLocaleDateString('en-US', {
                    day: '2-digit',
                    month: 'short',
                    year: 'numeric'
                  })}
                </span>
              </div>
              <div className="flex items-center gap-1 rounded-full px-2 py-1 backdrop-blur-sm">
                <Clock className="h-4 w-4" />
                <span className="text-sm">{formatRelativeTime(data?.blog?.createdAt)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="mx-auto max-w-7xl px-4 py-5 md:py-8 lg:py-10 xl:py-12">
        <div className="grid grid-cols-1 gap-4 md:gap-6 lg:grid-cols-3 2xl:gap-8">
          {/* Article Content */}
          <div className="lg:col-span-2">
            <div ref={contentRef}>
              <HtmlView content={processedContent} />
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-5 md:space-y-7 lg:col-span-1 lg:space-y-8">
            {((data?.blog?.blog_category && data?.blog?.blog_category?.length > 0) ||
              (data?.blog?.blog_tag && data?.blog?.blog_tag?.length > 0)) && (
              <Card className="p-4">
                <h6 className="text-card-foreground mb-4 text-lg font-semibold">Categories & Tags</h6>

                {data?.blog?.blog_category && data?.blog?.blog_category?.length > 0 && (
                  <div className="mb-4">
                    <h6 className="text-muted-foreground mb-2 flex items-center text-sm font-medium">
                      <FolderOpen className="mr-1 h-4 w-4" />
                      Categories
                    </h6>
                    <div className="flex flex-wrap gap-2">
                      {data.blog.blog_category.map(categoryItem => (
                        <Badge
                          key={categoryItem.category.id}
                          className="bg-primary text-primary-foreground hover:bg-primary/90 cursor-pointer text-xs transition-colors"
                          onClick={() => handleCategoryClick(categoryItem.category.id, categoryItem.category.name)}
                        >
                          {categoryItem.category.name}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}

                {data?.blog?.blog_tag && data?.blog?.blog_tag?.length > 0 && (
                  <div>
                    <h6 className="text-muted-foreground mb-2 flex items-center text-sm font-medium">
                      <Tag className="mr-1 h-4 w-4" />
                      Tags
                    </h6>
                    <div className="flex flex-wrap gap-2">
                      {data.blog.blog_tag.map(tagItem => (
                        <Badge
                          key={tagItem.tag.id}
                          variant="outline"
                          className="border-secondary text-secondary hover:bg-secondary/10 cursor-pointer text-xs transition-colors"
                          onClick={() => handleTagClick(tagItem.tag.id, tagItem.tag.name)}
                        >
                          {tagItem.tag.name}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
              </Card>
            )}

            {headings?.length > 0 ? (
              <Card className="gap-3 p-4 md:gap-4 lg:gap-6">
                <h6 className="text-lg font-semibold">On this page</h6>
                {/* Featured Section */}
                <ul className="space-y-2">
                  {headings.map(h => (
                    <li key={h.id}>
                      <a
                        href={`#${h.id}`}
                        className="text-primary hover:text-primary/80 cursor-pointer transition-colors hover:underline"
                        onClick={e => {
                          e.preventDefault()
                          const el = document.getElementById(h.id)
                          if (el) {
                            const offset = 100
                            const top = el.getBoundingClientRect().top + window.scrollY - offset
                            window.scrollTo({ top, behavior: 'smooth' })
                          }
                        }}
                      >
                        {h.text}
                      </a>
                    </li>
                  ))}
                </ul>
              </Card>
            ) : (
              <></>
            )}

            {/* Featured Section */}
            {data?.featuredBlog && (
              <Link
                href={PublicRoute.blogDetails(data?.featuredBlog.slug_id as string, data?.featuredBlog.slug as string)}
                style={{
                  animationDelay: `${300}ms`,
                  animationFillMode: 'both'
                }}
                className={cn(
                  `animate-in blog fade-in my-5 block transform transition-all duration-500 ease-out hover:scale-[1.02] md:my-7 lg:my-8`
                )}
              >
                <Card className="hidden p-0 sm:block">
                  <CardContent className="p-0">
                    <div className="relative h-48 overflow-hidden rounded-t-lg">
                      <Image src={buildImagePath(data?.featuredBlog?.image || '')} alt="Featured post" fill className="object-cover" />
                      <div className="absolute inset-0 bg-linear-to-t from-black/60 to-transparent" />
                      <div className="absolute right-4 bottom-4 left-4">
                        <div className="mb-2 flex items-center gap-1 text-xs text-white/90">
                          <Calendar className="h-3 w-3" />
                          {new Date(data?.featuredBlog?.createdAt).toLocaleDateString('en-US', {
                            day: '2-digit',
                            month: 'short',
                            year: 'numeric'
                          })}
                        </div>
                        <h3 className="text-sm leading-tight font-semibold text-white">{data?.featuredBlog?.title}</h3>
                      </div>
                    </div>
                    <div className="p-4">
                      <h2 className="text-card-foreground mb-2 font-bold">Featured</h2>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            )}
            {/* Share Section */}
            <SocialShare />

            {/* Related Blog Section */}
            {data?.relatedBlogs?.length > 0 && (
              <Card className="py-3 md:py-4 lg:py-6">
                <CardContent className="p-4 md:p-6">
                  <h3 className="text-card-foreground mb-4 font-bold">Related Blog</h3>
                  <div className="space-y-4">
                    {data.relatedBlogs.map(post => (
                      <Link
                        href={PublicRoute.blogDetails(post.slug_id as string, post.slug as string)}
                        key={post.id}
                        style={{
                          animationDelay: `${300}ms`,
                          animationFillMode: 'both'
                        }}
                        className={cn(`animate-in fade-in flex transform gap-3 transition-all duration-500 ease-out hover:scale-[1.02]`)}
                      >
                        <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg">
                          <Image
                            src={buildImagePath(post?.image || '')}
                            alt={post.title}
                            height={100}
                            width={100}
                            className="h-16 w-16 object-cover"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="text-muted-foreground mb-1 flex items-center gap-1 text-xs">
                            <Calendar className="h-3 w-3" />
                            <span>
                              {new Date(post.createdAt).toLocaleDateString('en-US', {
                                day: '2-digit',
                                month: 'short',
                                year: 'numeric'
                              })}
                            </span>
                          </div>
                          <h4 className="text-card-foreground line-clamp-2 text-sm leading-tight font-medium">{post.title}</h4>
                        </div>
                      </Link>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
