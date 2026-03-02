import { Skeleton } from '@/components/ui/skeleton'

interface MessageSkeletonProps {
  align: 'start' | 'end'
}

export default function MessageSkeleton({ align }: MessageSkeletonProps) {
  return (
    <div className={`flex ${align === 'end' ? 'justify-end' : 'justify-start'}`}>
      <div className={`max-w-md ${align === 'end' ? 'items-end' : 'items-start'}`}>
        <div className={`rounded-lg p-3 ${align === 'end' ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}>
          <Skeleton className={`h-4 w-32 ${align === 'end' ? 'bg-primary-foreground/20' : 'bg-slate-200'}`} />
          <Skeleton className={`mt-2 h-4 w-48 ${align === 'end' ? 'bg-primary-foreground/20' : 'bg-slate-200'}`} />
        </div>
        <Skeleton className="mt-1 h-3 w-16" />
      </div>
    </div>
  )
}
