import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'
interface MessageSkeletonProps {
  key?: number
}
export default function ChatItemSkeleton(key: any) {
  return (
    <div className={cn('flex items-end gap-2', key === 1 ? 'flex-row-reverse' : 'flex-row')}>
      {key === 1 && <Skeleton className="h-8 w-8 rounded-full" />}
      <div className="space-y-2">
        <Skeleton className={cn('h-10 w-40', key === 0 ? 'ml-auto' : '')} />
        <Skeleton className={cn('h-10 w-60', key === 0 ? 'ml-auto' : '')} />
      </div>
    </div>
  )
}
