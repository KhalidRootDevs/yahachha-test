import { DynamicPagination } from '@/components/shared/DynamicPagination'
import { Card, CardContent } from '@/components/ui/card'
import { formatRelativeTime } from '@/lib/utils'
import { useBuyerViewInformationQuery } from '@/store/features/seller/sellerApi'
import { AlertCircle, Users } from 'lucide-react'
import React from 'react'

export function ProfileVisitor() {
  const [currentPage, setCurrentPage] = React.useState(1)
  const { data: buyerViewInformation, isLoading: viewLoading, error } = useBuyerViewInformationQuery({ page: currentPage })

  if (viewLoading) {
    return <DataLoading />
  }

  //   if (error) {
  //     return <ErrorState />
  //   }

  if (error || !buyerViewInformation?.docs?.length) {
    return <EmptyState />
  }

  return (
    <Card className="py-2 md:py-4 lg:py-6">
      <CardContent className="space-y-2 rounded-lg bg-white p-2 sm:p-5">
        <div className="space-y-4">
          {buyerViewInformation.docs.map((buyer: BuyerCardProps, index: number) => (
            <BuyerCard key={index} buyer={buyer} />
          ))}
          <DynamicPagination paginationData={buyerViewInformation} currentPage={currentPage} onPageChange={setCurrentPage} />
        </div>
      </CardContent>
    </Card>
  )
}

interface BuyerCardProps {
  buyer: {
    user: {
      avatar: string | null
      name: string
    }
    preferredCategories: Array<{
      name: string
    }>
  }
  createdAt: string
}

const BuyerCard = ({ buyer }: { buyer: BuyerCardProps }) => {
  return (
    <Card className="border border-gray-200 bg-white p-6 transition-shadow hover:shadow-md">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          {/* Avatar placeholder */}
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-linear-to-br from-gray-300 to-gray-400">
            <span className="text-sm font-medium text-white">{buyer.buyer.user.name?.charAt?.(0)}</span>
          </div>

          <div className="flex-1">
            <div className="mb-1 flex items-center gap-2">
              <span className="font-medium text-gray-900">{buyer.buyer.user.name}</span>
            </div>

            <div className="text-gray-700">
              Interested in <span className="font-medium">{buyer.buyer.preferredCategories.map(cat => cat.name).join(', ')}</span>
            </div>
          </div>
        </div>
        <span className="text-sm text-gray-500">{formatRelativeTime(buyer.createdAt)}</span>
      </div>
    </Card>
  )
}

const DataLoading = () => (
  <Card className="animate-pulse border border-gray-200 bg-white p-6">
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-4">
        <div className="h-12 w-12 rounded-full bg-gray-300"></div>
        <div className="flex-1 space-y-2">
          <div className="h-4 w-32 rounded bg-gray-300"></div>
          <div className="h-3 w-48 rounded bg-gray-300"></div>
        </div>
      </div>
      <div className="h-3 w-20 rounded bg-gray-300"></div>
    </div>
  </Card>
)

const EmptyState = () => (
  <div className="flex flex-col items-center justify-center rounded-lg border border-gray-200 bg-gray-50 p-10 text-center">
    <Users className="mb-3 h-10 w-10 text-gray-400" />
    <h3 className="text-lg font-semibold text-gray-800">No visitors yet</h3>
    <p className="mt-1 text-sm text-gray-600">Once buyers start viewing your profile, their details will appear here.</p>
  </div>
)

const ErrorState = () => (
  <div className="flex flex-col items-center justify-center rounded-lg border border-red-200 bg-red-50 p-10 text-center">
    <AlertCircle className="mb-3 h-10 w-10 text-red-500" />
    <h3 className="text-lg font-semibold text-red-700">Something went wrong</h3>
    <p className="mt-1 text-sm text-red-600">We couldn’t load your visitors. Please try again later.</p>
  </div>
)
