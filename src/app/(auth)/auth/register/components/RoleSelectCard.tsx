import { Checkbox } from '@/components/ui/checkbox'
import { cn } from '@/lib/utils'
import Image from 'next/image'

export default function RoleSelectCard({
  className,
  bgClass,
  title,
  icon,
  bgIcon,
  checked = false
}: {
  className?: string
  bgClass?: string
  title: string
  icon: string
  bgIcon: string
  checked?: boolean
}) {
  return (
    <div
      className={` ${checked ? 'border-primary border-2' : 'border-[ #CBCBCB] border-2'} relative overflow-hidden rounded-lg p-4 text-[#3F3F46] ${className}`}
    >
      <Image width={200} height={200} src={bgIcon} alt="bg-icon" className={cn('absolute -top-20 -left-5', bgClass)} />

      <div className="flex items-center justify-end">
        <Checkbox
          checked={checked}
          className="border-background-secondary focus:ring-primary-50 size-5 rounded-sm border-2 md:size-6 md:rounded-md"
        />
      </div>
      <Image width={100} height={100} src={icon} alt="icon" className="size-6 md:size-8" />
      <div className="relative z-10 mt-3 mb-8 text-base font-semibold">{title}</div>
    </div>
  )
}
