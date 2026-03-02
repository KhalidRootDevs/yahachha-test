import { ISubCategory } from '@/types'
import Link from 'next/link'

interface ServiceCategoryProps {
  id: string
  title: string
  services: ISubCategory[]
}

export default function ServiceCategories({
  id = 'Media Editing Service',
  title = 'Media Editing Service',
  services
}: ServiceCategoryProps) {
  return (
    <div id={id} className="scroll-offset w-full">
      {/* Header */}
      <div className="bg-gray-100 px-4 py-3 md:px-6 md:py-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-gray-900 sm:text-lg md:text-xl lg:text-2xl">{title}</h2>
          <span className="text-sm text-gray-700 md:text-base">{services.length} Services</span>
        </div>
      </div>

      {/* Services Grid */}
      <div className="grid grid-cols-1 gap-x-4 md:grid-cols-3 lg:grid-cols-5">
        {services.map((service, index) => (
          <Link key={index} href={'#'} className="border-b px-4 py-2.5 transition-colors hover:bg-gray-50 md:px-6 md:py-4">
            <span className="text-sm text-gray-800 md:text-base">{service?.name}</span>
          </Link>
        ))}
      </div>
    </div>
  )
}
