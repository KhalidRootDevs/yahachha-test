'use client'
import Avatar from '@/components/shared/Avatar'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { IAllCategory } from '@/types'
import { ArrowUpRight, Menu } from 'lucide-react'
import Link from 'next/link'

export default function ServiceBanner({ data, sellerData }: { data: IAllCategory[]; sellerData: any[] }) {
  const avatars = ['/images/group-img-1.png', '/images/group-img-2.png', '/images/group-img-3.png']

  // Smooth scroll to the category
  const handleJump = (id: string) => {
    const element = document.getElementById(id)
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' })
    }
  }

  return (
    <div className="w-full bg-black px-4 py-0 sm:py-10 md:px-8 md:py-12 2xl:px-16">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 py-8 sm:gap-8 sm:py-12 md:flex-row md:py-16">
        {/* Left side with heading and dropdown */}
        <div className="w-full space-y-4 sm:space-y-6 md:w-auto">
          <div className="space-y-2">
            <h1 className="text-2xl font-bold text-white sm:text-3xl md:text-4xl lg:text-5xl">Explore Our Range</h1>

            <div className="flex flex-wrap items-center gap-2 sm:gap-0">
              <div className="mr-2 flex -space-x-3 sm:-space-x-4">
                {sellerData.map((seller: any) =>
                  seller.user.avatar != '' ? (
                    <div
                      key={seller.id}
                      className="h-8.75 w-8.75 overflow-hidden rounded-full border-2 border-white sm:h-10 sm:w-10 md:h-12.5 md:w-12.5"
                    >
                      <Avatar
                        className="h-full w-full object-contain"
                        src={seller.user.avatar}
                        name={seller.user.name}
                        fallbackClassName="text-xl font-semibold"
                      />
                    </div>
                  ) : (
                    <></>
                  )
                )}
              </div>
              <h1 className="text-2xl font-bold text-white sm:text-3xl md:text-4xl lg:text-5xl">of Professional</h1>
            </div>

            <div className="mt-3 flex flex-col items-start gap-3 sm:mt-0 sm:flex-row sm:items-center">
              <h1 className="text-2xl font-bold text-white sm:text-3xl md:text-4xl lg:text-5xl">Services</h1>
              <Select onValueChange={handleJump}>
                <SelectTrigger className="mt-2 w-full border-none bg-zinc-800 py-4 text-sm text-white focus:ring-0 focus:ring-offset-0 sm:mt-0 sm:w-75 sm:py-6 sm:text-base">
                  <SelectValue placeholder="Jump to a service category" />
                </SelectTrigger>
                <SelectContent>
                  {data?.map(service => (
                    <SelectItem value={service?.id} key={service?.id}>
                      {service?.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        {/* Right side with card */}
        <Link
          href="/auth/login"
          className="relative mt-4 h-37.5 w-full rounded-xl bg-green-300 p-4 sm:h-42.5 sm:p-6 md:mt-0 md:w-75 lg:w-87.5"
        >
          <p className="mb-6 text-sm font-medium text-black sm:mb-8 sm:text-base">Find the perfect freelancer for your project needs.</p>

          <div className="absolute bottom-4 left-4 sm:bottom-6 sm:left-6">
            <div className="rounded bg-black p-1.5 text-white sm:p-2">
              <Menu size={16} className="sm:h-5 sm:w-5" />
            </div>
          </div>

          {/* Decorative elements */}
          <div className="absolute right-4 bottom-4 sm:right-6 sm:bottom-6">
            <ArrowUpRight className="h-5 w-5 rotate-45 transform text-black sm:h-6 sm:w-6" />
          </div>

          <div className="absolute right-10 -bottom-2 h-12 w-12 rounded-full border border-black opacity-30 sm:right-12 sm:h-16 sm:w-16"></div>
          <div className="absolute right-16 -bottom-4 h-16 w-16 rounded-full border border-black opacity-20 sm:right-20 sm:-bottom-6 sm:h-24 sm:w-24"></div>
        </Link>
      </div>
    </div>
  )
}
