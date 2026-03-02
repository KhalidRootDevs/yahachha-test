import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { buildImagePath } from '@/utils/buildImagePath'
import Link from 'next/link'

interface IProps {
  title?: string
  description?: string
  cover?: string
  cta?: string
  ctaText?: string
  userType?: 'seller' | 'buyer' | 'all'
}

export default function BannerPreview({ title, description, cover, cta, ctaText, userType = 'all' }: IProps) {
  const bannerImageUrl = cover?.startsWith('http') || cover?.startsWith('data:image') ? cover : buildImagePath(cover || '')

  return (
    <div className={cn('group @container relative overflow-hidden rounded-lg', userType === 'buyer' ? 'aspect-4/1' : 'aspect-3/1')}>
      {(title || description || ctaText) && <div className="absolute z-30 h-full w-full bg-black/40"></div>}
      <img
        alt={title}
        src={bannerImageUrl}
        className="h-full w-full transform object-cover transition-all duration-300 group-hover:scale-105"
      />
      <div className="absolute inset-0 z-40 flex flex-col items-start justify-center gap-1 px-4 min-[350px]:gap-2 sm:gap-3 @sm:px-6 @md:px-8">
        {title && (
          <h2 className="line-clamp-2 text-sm font-bold text-white @md:text-xl @lg:text-2xl @xl:text-3xl @2xl:text-4xl">{title}</h2>
        )}
        {description && <p className="line-clamp-2 text-xs text-white @md:text-base @lg:text-lg @2xl:text-xl">{description}</p>}
        {ctaText && (
          <Link href={cta || '/'}>
            <Button className="h-7 rounded-sm px-2 text-[10px] @xs:h-8 @xs:px-3 @xs:text-xs @sm:px-4 @md:text-base @xl:h-9">
              {ctaText}
            </Button>
          </Link>
        )}
      </div>
    </div>
  )
}
