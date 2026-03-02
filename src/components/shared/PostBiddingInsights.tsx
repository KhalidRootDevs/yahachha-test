'use client'

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { formatPrice } from '@/lib/utils'
import { usePostBiddingInsightsQuery } from '@/store/features/proposal/projectProposalApi'
import { Calendar, Star } from 'lucide-react'
import { useState } from 'react'
import { DynamicPagination } from './DynamicPagination'

export function PostBiddingInsights({ projectId }: { projectId: string }) {
  const [currentPage, setCurrentPage] = useState(1)
  const {
    data: postBiddingInsights,
    isLoading: biddingLoading,
    error
  } = usePostBiddingInsightsQuery(
    {
      projectId,
      queries: { page: currentPage, limit: 2 }
    },
    { skip: !projectId }
  )

  const jobPostData = postBiddingInsights?.docs || []
  const paginationData = postBiddingInsights || {}

  if (error) {
    return null
  }
  if (jobPostData.length === 0) {
    return null
  }
  return (
    <Accordion type="single" collapsible className="w-full pr-0 sm:pr-2" defaultValue="item-1">
      <AccordionItem value="item-1">
        <AccordionTrigger className="text-xl font-semibold text-white">Post Bidding Information</AccordionTrigger>
        <AccordionContent className="flex flex-col gap-4 text-balance">
          <div className="space-y-1">
            {/* Header */}
            <div className="text-muted-foreground bg-muted/30 hidden grid-cols-12 gap-2 border-b px-3 py-1.5 text-xs font-medium tracking-wide uppercase md:grid">
              <div className="col-span-2">Seller</div>
              <div className="col-span-4">Category</div>
              <div className="col-span-2">Rating</div>
              <div className="col-span-2">Earnings</div>
              <div className="col-span-2">Date</div>
            </div>

            {/* Rows */}
            {jobPostData.map((post: IConnectionProps, index: number) => (
              <div
                key={index}
                className="border-border/50 flex flex-col gap-2 rounded-sm border border-b p-2 px-3 py-3 md:grid md:grid-cols-12 md:items-center md:border-none md:py-2"
              >
                {/* Seller Info */}
                <div className="flex items-center justify-between md:col-span-2 md:justify-start">
                  <div className="flex items-center space-x-2">
                    <Avatar className="h-7 w-7 md:h-6 md:w-6">
                      <AvatarFallback className="text-xs">
                        {post?.connection?.seller?.categories[0]?.name?.charAt(0).toUpperCase() || 'U'}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex items-center space-x-0.5">
                      {Array.from({ length: 5 }, (_, i) => (
                        <Star
                          key={i}
                          className={`h-3 w-3 md:h-2.5 md:w-2.5 ${i < post.connection.seller.user.rating_seller ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`}
                        />
                      ))}
                    </div>
                  </div>
                  <div className="text-sm font-semibold text-green-600 md:hidden">
                    {formatPrice(Number(post.connection.seller.totalEarned))}
                  </div>
                </div>

                <div className="flex items-center justify-between md:contents">
                  <div className="flex items-center space-x-3 md:col-span-4">
                    <Badge variant="outline" className="h-6 px-2 py-1 text-xs md:h-5 md:px-1.5 md:py-0.5">
                      {post?.connection?.seller?.categories[0]?.name || '---'}
                    </Badge>
                  </div>

                  <div className="flex items-center space-x-4 md:contents">
                    <div className="md:col-span-2">
                      <div className="flex items-center space-x-0.5">
                        <span className="text-sm font-medium">{post.connection.seller.user.rating_seller}</span>
                        <span className="text-muted-foreground text-xs">/5</span>
                      </div>
                    </div>

                    <div className="hidden md:col-span-2 md:block">
                      <div className="text-sm font-semibold text-green-600">{formatPrice(Number(post.connection.seller.totalEarned))}</div>
                    </div>

                    <div className="md:col-span-2">
                      <div className="text-muted-foreground flex items-center space-x-1 text-xs">
                        <Calendar className="h-3 w-3 md:h-2.5 md:w-2.5" />
                        <span>{formatDate(post.createdAt)}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <DynamicPagination paginationData={paginationData} currentPage={currentPage} onPageChange={setCurrentPage} />
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  )
}

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  })
}

const renderStars = (rating: number) => {
  return Array.from({ length: 5 }, (_, i) => (
    <Star
      key={i}
      className={`h-4 w-4 ${
        i < Math.floor(rating) ? 'fill-yellow-400 text-yellow-400' : i < rating ? 'fill-yellow-400/50 text-yellow-400' : 'text-gray-300'
      }`}
    />
  ))
}

export interface IConnectionProps {
  connection: Connection
  createdAt: string
}

export interface Connection {
  seller: Seller
}

export interface Seller {
  categories: Category[]
  totalEarned: string
  user: User
}

export interface Category {
  name: string
}

export interface User {
  //   rating: number
  rating_seller: number
}
