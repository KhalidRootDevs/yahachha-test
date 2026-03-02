import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { formatRelativeTime } from '@/lib/utils'
import type { IReviews } from '@/types'
import { buildImagePath } from '@/utils/buildImagePath'
import { Star, StarHalf } from 'lucide-react'

interface ReviewCardProps {
  reviews: IReviews[]
}

const ReviewCard = ({ reviews }: ReviewCardProps) => {
  const getRoleBadgeStyle = (role: string) => {
    switch (role) {
      case 'seller':
        return 'bg-blue-100 text-blue-800 border-blue-200 hover:bg-blue-200'
      case 'buyer':
        return 'bg-green-100 text-green-800 border-green-200 hover:bg-green-200'
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200 hover:bg-gray-200'
    }
  }

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'seller':
        return '💼'
      case 'buyer':
        return '🛒'
      default:
        return '👤'
    }
  }

  const renderStars = (rating: number) => {
    const stars = []
    const fullStars = Math.floor(rating)
    const hasHalfStar = rating % 1 !== 0

    for (let i = 0; i < fullStars; i++) {
      stars.push(<Star key={i} className="h-4 w-4 fill-yellow-400 text-yellow-400" />)
    }

    if (hasHalfStar) {
      stars.push(<StarHalf key="half" className="h-4 w-4 fill-yellow-400 text-yellow-400" />)
    }

    const remainingStars = 5 - Math.ceil(rating)
    for (let i = 0; i < remainingStars; i++) {
      stars.push(<Star key={`empty-${i}`} className="h-4 w-4 text-gray-300" />)
    }

    return stars
  }

  if (!reviews || reviews.length === 0) {
    return (
      <div className="w-full p-6">
        <Card className="border-2 border-dashed border-gray-200">
          <CardContent className="flex flex-col items-center justify-center py-12">
            <div className="mb-4 text-4xl">⭐</div>
            <h3 className="mb-2 text-lg font-semibold text-gray-600">No Reviews Yet</h3>
            <p className="text-center text-sm text-gray-500">Be the first to leave a review for this project</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="w-full p-4 sm:p-6">
      {/* Header Section */}
      <div className="mb-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-900">Reviews</h2>
          <Badge variant="secondary" className="text-sm">
            {reviews.length} Review{reviews.length !== 1 ? 's' : ''}
          </Badge>
        </div>
        <p className="mt-1 text-sm text-gray-600">What others are saying about this project</p>
      </div>

      {/* Reviews List */}
      <div className="space-y-6">
        {reviews.map(review => (
          <Card key={review.id} className="border border-gray-200 transition-all duration-200 hover:border-gray-300 hover:shadow-md">
            <CardContent className="p-6">
              <div className="flex items-start gap-4">
                {/* Avatar Section */}
                <div className="shrink-0">
                  <Avatar className="h-12 w-12 border-2 border-gray-100 shadow-sm">
                    <AvatarImage
                      src={buildImagePath(review.users_reviews_fromIdTousers.avatar) || '/placeholder.svg'}
                      alt={review.users_reviews_fromIdTousers.name}
                      className="object-cover"
                    />
                    <AvatarFallback className="bg-linear-to-br from-blue-100 to-purple-100 text-lg font-semibold text-gray-700">
                      {review.users_reviews_fromIdTousers.name?.charAt?.(0).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                </div>

                {/* Content Section */}
                <div className="min-w-0 flex-1">
                  {/* User Info and Role */}
                  <div className="mb-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-3">
                      <h3 className="text-lg font-semibold text-gray-900">{review.users_reviews_fromIdTousers.name}</h3>
                      <Badge
                        variant="outline"
                        className={`text-xs font-medium ${getRoleBadgeStyle(review.users_reviews_fromIdTousers.role.name)}`}
                      >
                        <span className="mr-1">{getRoleIcon(review.users_reviews_fromIdTousers.role.name)}</span>
                        {review.users_reviews_fromIdTousers.role.name?.charAt?.(0).toUpperCase() +
                          review.users_reviews_fromIdTousers.role.name.slice(1)}
                      </Badge>
                    </div>
                    <span className="text-sm font-medium text-gray-500">{formatRelativeTime(review.createdAt)}</span>
                  </div>

                  {/* Rating Section */}
                  <div className="mb-4 flex items-center gap-3">
                    <div className="flex items-center gap-1">{renderStars(review.rating)}</div>
                    <span className="text-sm font-semibold text-gray-700">{review.rating.toFixed(1)} out of 5</span>
                  </div>

                  {/* Comment Section */}
                  <div className="rounded-lg border-l-4 border-blue-200 bg-gray-50 p-4">
                    <p className="leading-relaxed text-gray-700">{review.comment}</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Summary Section */}
      {reviews.length > 0 && (
        <div className="mt-8 rounded-lg border border-blue-100 bg-linear-to-r from-blue-50 to-purple-50 p-4">
          <div className="flex items-center justify-center gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-900">
                {(reviews.reduce((acc, review) => acc + review.rating, 0) / reviews.length).toFixed(1)}
              </div>
              <div className="text-sm text-gray-600">Average Rating</div>
            </div>
            <div className="flex items-center gap-1">
              {renderStars(reviews.reduce((acc, review) => acc + review.rating, 0) / reviews.length)}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default ReviewCard
