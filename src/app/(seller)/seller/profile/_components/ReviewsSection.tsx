'use client'

import { DynamicPagination } from '@/components/shared/DynamicPagination'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Skeleton } from '@/components/ui/skeleton'
import { useGetReviewsByRoleAndIdQuery } from '@/store/features/review/reviewApi'
import { buildImagePath } from '@/utils/buildImagePath'
import { MessageSquareQuote, Star } from 'lucide-react'
import moment from 'moment'
import { useState } from 'react'

import VerifiedBadge from '@/components/pages/seller/verified-badge'

interface ReviewsSectionProps {
  userId: string
}

export default function ReviewsSection({ userId }: ReviewsSectionProps) {
  const [currentPage, setCurrentPage] = useState(1)
  const limit = 10

  const { data, isLoading, isError } = useGetReviewsByRoleAndIdQuery({
    role: 'seller',
    id: userId,
    page: currentPage,
    limit: limit
  })

  if (isLoading) {
    return (
      <div className="space-y-6">
        {[1, 2, 3].map(i => (
          <div key={i} className="flex flex-col gap-4 border-b border-gray-100 py-6 last:border-0">
            <div className="flex justify-between">
              <div className="space-y-2">
                <Skeleton className="h-5 w-48" />
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map(s => (
                    <Skeleton key={s} className="h-3 w-3 rounded-full" />
                  ))}
                  <Skeleton className="ml-2 h-3 w-16" />
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-9 w-9 rounded-full" />
              </div>
            </div>
            <Skeleton className="h-16 w-full" />
          </div>
        ))}
      </div>
    )
  }

  if (isError) {
    return (
      <div className="flex h-40 flex-col items-center justify-center text-gray-500">
        <p>Failed to load reviews. Please try again later.</p>
      </div>
    )
  }

  const reviews = data?.docs || []
  const totalDocs = data?.totalDocs || 0

  if (reviews.length === 0) {
    return (
      <div className="flex h-40 flex-col items-center justify-center text-gray-400">
        <MessageSquareQuote className="mb-2 h-10 w-10 opacity-20" />
        <p className="text-sm italic">No reviews yet.</p>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col">
        {reviews.map((review: any) => (
          <div key={review.id} className="flex flex-col gap-5 border-b-2 border-[#FEFEFE] py-8 first:pt-0 last:border-0 last:pb-0">
            {/* Header: Top Left and Top Right */}
            <div className="flex items-start justify-between gap-4">
              {/* Left Side: Job title, Rating, and Date */}
              <div className="flex flex-col gap-2">
                <h3 className="text-base font-bold text-[#000000]">{review.project?.title || 'Review Title'}</h3>
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-0.5">
                    {[1, 2, 3, 4, 5].map(star => (
                      <Star
                        key={star}
                        size={20}
                        className={`h-3 w-3 ${star <= review.rating ? 'fill-[#F2994A] text-[#F2994A]' : 'fill-white stroke-gray-400'}`}
                      />
                    ))}
                  </div>
                  <span className="text-xs font-bold text-[#CBCBCB]">|</span>
                  <span className="text-xs text-[#71717A]">{moment(review.createdAt).format('MMM D, YYYY')}</span>
                </div>
              </div>

              {/* Right Side: Buyer Info */}
              <div className="flex items-center gap-3">
                <div className="flex flex-col items-end">
                  <div className="flex items-center gap-1.5">
                    <span className="text-sm font-bold text-[#333333]">{review.users_reviews_fromIdTousers?.name}</span>
                    {review.users_reviews_fromIdTousers?.verified && <VerifiedBadge />}
                  </div>
                  <span className="text-[10px] tracking-wider text-[#828282] italic">Verified</span>
                </div>
                <Avatar className="h-10 w-10 border border-gray-100 shadow-xs">
                  <AvatarImage
                    src={buildImagePath(review.users_reviews_fromIdTousers?.avatar)}
                    alt={review.users_reviews_fromIdTousers?.name}
                  />
                  <AvatarFallback>{review.users_reviews_fromIdTousers?.name?.charAt(0).toUpperCase()}</AvatarFallback>
                </Avatar>
              </div>
            </div>

            {/* Comment Body */}
            <p className="text-sm leading-relaxed text-pretty text-[#000000]">{review.comment}</p>
          </div>
        ))}
      </div>

      {totalDocs > limit && (
        <div className="border-t border-gray-100 pt-6">
          <DynamicPagination
            paginationData={{
              totalDocs: data.totalDocs,
              limit: data.limit,
              page: data.page,
              totalPages: data.totalPages,
              hasNextPage: data.hasNextPage,
              nextPage: data.nextPage,
              hasPrevPage: data.hasPrevPage,
              prevPage: data.prevPage
            }}
            currentPage={currentPage}
            onPageChange={setCurrentPage}
          />
        </div>
      )}
    </div>
  )
}
