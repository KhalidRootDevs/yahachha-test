'use client'

import { Button } from '@/components/ui/button'
import { ChevronLeft, ChevronRight, MoreHorizontal } from 'lucide-react'

interface PaginationData {
  totalDocs: number
  limit: number
  page: number
  totalPages: number
  hasNextPage: boolean
  nextPage: number | null
  hasPrevPage: boolean
  prevPage: number | null
}

interface DynamicPaginationProps {
  paginationData: PaginationData
  currentPage: number
  onPageChange: (page: number) => void
}

export function DynamicPagination({ paginationData, currentPage, onPageChange }: DynamicPaginationProps) {
  const { totalPages, hasNextPage, hasPrevPage } = paginationData
  const pages = []
  // Generate page numbers with ellipsis logic
  const startPage = Math.max(1, currentPage - 1)
  const endPage = Math.min(totalPages, currentPage + 1)

  // Always show first page
  if (startPage > 1) {
    pages.push(1)
    if (startPage > 2) {
      pages.push('...')
    }
  }

  // Show current range
  for (let i = startPage; i <= endPage; i++) {
    pages.push(i)
  }

  // Always show last page
  if (endPage < totalPages) {
    if (endPage < totalPages - 1) {
      pages.push('...')
    }
    pages.push(totalPages)
  }
  if (!hasNextPage && !hasPrevPage && totalPages <= 1) {
    return null
  } else {
    return (
      <div className="mt-6 flex items-center justify-between px-2">
        {/* Mobile: Compact pagination */}
        <div className="flex w-full items-center justify-between md:hidden">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onPageChange(currentPage - 1)}
            disabled={!hasPrevPage}
            className="flex items-center space-x-1"
          >
            <ChevronLeft className="h-4 w-4" />
            <span>Prev</span>
          </Button>

          <div className="flex items-center space-x-2">
            <span className="text-muted-foreground text-sm">
              Page {currentPage} of {totalPages}
            </span>
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={() => onPageChange(currentPage + 1)}
            disabled={!hasNextPage}
            className="flex items-center space-x-1"
          >
            <span>Next</span>
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>

        {/* Desktop: Full pagination */}
        <div className="hidden w-full items-center justify-center space-x-2 md:flex">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onPageChange(currentPage - 1)}
            disabled={!hasPrevPage}
            className="flex items-center space-x-1"
          >
            <ChevronLeft className="h-4 w-4" />
            <span>Previous</span>
          </Button>

          <div className="flex items-center space-x-1">
            {pages.map((page, index) => (
              <div key={index}>
                {page === '...' ? (
                  <Button variant="ghost" size="sm" disabled>
                    <MoreHorizontal className="h-4 w-4" />
                  </Button>
                ) : (
                  <Button
                    variant={currentPage === page ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => onPageChange(page as number)}
                    className="min-w-[40px]"
                  >
                    {page}
                  </Button>
                )}
              </div>
            ))}
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={() => onPageChange(currentPage + 1)}
            disabled={!hasNextPage}
            className="flex items-center space-x-1"
          >
            <span>Next</span>
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    )
  }
}

// how can use
// const paginationData = {
//   totalDocs: 25,
//   limit: 10,
//   page: 3,
//   totalPages: 3,
//   hasNextPage: false,
//   nextPage: null,
//   hasPrevPage: true,
//   prevPage: 2,
// }

//  <DynamicPagination paginationData={paginationData} currentPage={currentPage} onPageChange={setCurrentPage} />
