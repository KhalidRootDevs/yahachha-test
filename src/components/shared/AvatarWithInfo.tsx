import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { cn } from '@/lib/utils'
import { buildImagePath } from '@/utils/buildImagePath'

export default function AvatarWithInfo({
  name,
  title,
  details,
  image,
  className,
  imageClass,
  active
}: {
  name: string
  title: string
  details?: string
  className?: string
  image?: string
  imageClass?: string
  active: boolean
}) {
  return (
    <div className={cn('my-4 flex items-center gap-1', className)}>
      <Avatar className={cn('h-9 w-9 rounded-full', imageClass)}>
        <AvatarImage width={400} height={400} src={buildImagePath(image)} alt="Profile Image" />
        <AvatarFallback className="text-white">{name?.charAt?.(0).toUpperCase()}</AvatarFallback>
      </Avatar>
      <div className={cn('text-sm', active === true && 'text-[#71717A]')}>
        <h2 className={'font-bold'}>{title}</h2>
        <p className={'text-xs'}>{details}</p>
      </div>
    </div>
  )
}
