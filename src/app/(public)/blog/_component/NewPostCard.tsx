import { buildImagePath } from '@/utils/buildImagePath'
import { ArrowRight } from 'lucide-react'
import Image from 'next/image'

type NewPostCardProps = {
  id: string | number
  image?: string
  title: string
  date: string
  type?: 'primary' | 'secondary'
}

export default function NewPostCard({ id, image, title, date, type = 'primary' }: NewPostCardProps) {
  return type == 'primary' ? (
    <div className="h-full overflow-hidden border-none shadow-none">
      <div className="relative">
        <Image
          src={image ? buildImagePath(image) : '/placeholder.svg'}
          alt={title}
          width={400}
          height={250}
          className="h-48 w-full rounded-xl object-cover sm:h-72"
        />
        <div className="text-primary absolute top-4 right-4 h-8 w-8 cursor-pointer rounded-full bg-white/80 p-0 hover:bg-white">
          <div className="flex h-8 w-8 -rotate-45 items-center justify-center rounded-full bg-white/80 hover:bg-white">
            <ArrowRight className="text-primary h-4 w-4" />
          </div>
        </div>
      </div>
      <div className="p-4 pb-0">
        <div className="bottom-4 flex items-center justify-start gap-1 rounded text-xs text-gray-700">
          <span className="h-1.5 w-1.5 rounded-full bg-black"></span>
          {date}
        </div>
        <h3 className="mb-2 text-base font-semibold">{title}</h3>
      </div>
    </div>
  ) : (
    <div className="relative h-76 overflow-hidden border-none shadow-none sm:h-[372px]">
      <div className="relative h-full">
        <Image
          src={image ? buildImagePath(image) : '/placeholder.svg'}
          alt={title}
          width={400}
          height={250}
          className="h-full w-full rounded-xl object-cover"
        />
        <div className="text-primary absolute top-4 right-4 h-8 w-8 cursor-pointer rounded-full bg-white/80 p-0 hover:bg-white">
          <div className="flex h-8 w-8 -rotate-45 items-center justify-center rounded-full bg-white/80 hover:bg-white">
            <ArrowRight className="text-primary h-4 w-4" />
          </div>
        </div>
      </div>
      <div className="bg-blur-md absolute inset-x-0 bottom-0 rounded-br-xl rounded-bl-xl bg-black/30 p-4 text-white">
        <div className="bottom-4 flex w-fit items-center justify-start gap-1 rounded-2xl bg-white px-2 text-xs text-black">
          <span className="h-1.5 w-1.5 rounded-full bg-black"></span>
          {date}
        </div>
        <h3 className="mb-2 text-base font-semibold">{title}</h3>
      </div>
    </div>
  )
}
