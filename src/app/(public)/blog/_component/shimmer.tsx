import { cn } from '@/lib/utils'

interface ShimmerProps {
  className?: string
}

export function Shimmer({ className }: ShimmerProps) {
  return (
    <div
      className={cn(
        'animate-pulse bg-linear-to-r from-gray-200 via-gray-300 to-gray-200 bg-size-[200%_100%]',
        'animate-[shimmer_1.5s_ease-in-out_infinite]',
        className
      )}
    />
  )
}

// Search Result Card Shimmer
export function SearchResultShimmer() {
  return (
    <div className="overflow-hidden rounded-lg border bg-white shadow-sm">
      {/* Image shimmer */}
      <div className="relative aspect-video overflow-hidden">
        <Shimmer className="h-full w-full" />
      </div>

      {/* Content shimmer */}
      <div className="space-y-3 p-4">
        {/* Title shimmer - 2 lines */}
        <div className="space-y-2">
          <Shimmer className="h-4 w-full rounded" />
          <Shimmer className="h-4 w-3/4 rounded" />
        </div>

        {/* Content shimmer - 3 lines */}
        <div className="space-y-2">
          <Shimmer className="h-3 w-full rounded" />
          <Shimmer className="h-3 w-full rounded" />
          <Shimmer className="h-3 w-2/3 rounded" />
        </div>

        {/* Author info shimmer */}
        <div className="flex items-center gap-2 pt-2">
          <Shimmer className="h-5 w-5 rounded-full" />
          <Shimmer className="h-3 w-20 rounded" />
          <Shimmer className="h-3 w-1 rounded" />
          <Shimmer className="h-3 w-16 rounded" />
        </div>
      </div>
    </div>
  )
}

// Search Header Shimmer
export function SearchHeaderShimmer() {
  return (
    <div className="mb-6 space-y-3">
      <Shimmer className="h-8 w-80 rounded" />
      <Shimmer className="h-4 w-32 rounded" />
    </div>
  )
}
