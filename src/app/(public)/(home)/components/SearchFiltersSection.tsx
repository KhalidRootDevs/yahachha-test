'use client'
import { Button } from '@/components/ui/button'
import { Camera, Palette } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'

const SearchFiltersSection = () => {
  const [isFiltersVisible, setIsFiltersVisible] = useState(false)
  const filtersRef = useRef<HTMLElement>(null)

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsFiltersVisible(true)
        }
      },
      { threshold: 0.2 }
    )

    if (filtersRef.current) {
      observer.observe(filtersRef.current)
    }

    return () => {
      if (filtersRef.current) {
        observer.unobserve(filtersRef.current)
      }
    }
  }, [])

  return (
    <section ref={filtersRef} className="mx-auto max-w-7xl overflow-hidden lg:overflow-visible lg:px-0 xl:px-8 2xl:px-0">
      <div className="relative w-full overflow-hidden bg-linear-to-br from-slate-50 via-white to-gray-50 px-10 py-12 sm:px-6 sm:py-16 lg:py-20">
        {/* Background decorative elements */}
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute top-20 left-10 h-72 w-72 rounded-full bg-teal-200/10 blur-3xl"></div>
          <div className="absolute right-10 bottom-20 h-96 w-96 rounded-full bg-green-200/10 blur-3xl"></div>
          <div className="absolute top-1/2 left-1/2 h-64 w-64 -translate-x-1/2 -translate-y-1/2 transform rounded-full bg-yellow-200/10 blur-2xl"></div>
        </div>

        <div className="relative z-10 container mx-auto">
          <div className="mx-auto grid max-w-7xl items-center gap-8 lg:grid-cols-2 lg:gap-16">
            {/* Left Content - Fixed Image Layout */}
            <div
              className={`relative flex justify-center transition-all duration-1000 ease-out ${
                isFiltersVisible ? 'translate-x-0 opacity-100' : '-translate-x-12 opacity-0'
              }`}
            >
              <div className="relative max-w-xs sm:max-w-md">
                {/* Main Professional Card */}
                <div className="from-primary/90 to-secondary/90 rotate-2 transform rounded-3xl bg-linear-to-br p-3 shadow-2xl transition-transform duration-500 hover:rotate-0">
                  <div className="overflow-hidden rounded-2xl bg-white">
                    <Image
                      src="/images/filtering/professional.webp"
                      alt="Professional"
                      className="h-80 w-72 object-cover object-center"
                      width={288}
                      height={320}
                      loading="lazy"
                    />
                  </div>
                </div>

                {/* Floating Food Service Card */}
                <div
                  className={`absolute -bottom-6 -left-8 transform rounded-2xl bg-white p-2 shadow-xl transition-all delay-200 duration-700 ${
                    isFiltersVisible ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
                  } hover:scale-105`}
                >
                  <Image
                    src="/images/filtering/food-service.webp"
                    alt="Food service"
                    className="h-24 w-24 rounded-xl object-cover"
                    width={96}
                    height={96}
                    loading="lazy"
                  />
                </div>

                {/* Floating mini cards */}
                <div
                  className={`absolute top-1/4 -left-8 transform rounded-xl bg-white p-2 shadow-lg transition-all delay-300 duration-700 ${
                    isFiltersVisible ? 'translate-x-0 opacity-100' : '-translate-x-4 opacity-0'
                  } hover:scale-110`}
                >
                  <div className="bg-secondary/90 flex h-6 w-6 items-center justify-center rounded-full">
                    <Camera className="h-3 w-3 text-white" />
                  </div>
                </div>

                <div
                  className={`absolute -right-8 bottom-1/4 transform rounded-xl bg-white p-2 shadow-lg transition-all delay-400 duration-700 ${
                    isFiltersVisible ? 'translate-x-0 opacity-100' : 'translate-x-4 opacity-0'
                  } hover:scale-110`}
                >
                  <div className="bg-primary flex h-6 w-6 items-center justify-center rounded-full">
                    <Palette className="h-3 w-3 text-white" />
                  </div>
                </div>
              </div>
            </div>

            {/* Right Content */}
            <div
              className={`space-y-6 text-center transition-all delay-300 duration-1000 ease-out lg:space-y-8 lg:text-left ${
                isFiltersVisible ? 'translate-x-0 opacity-100' : 'translate-x-12 opacity-0'
              }`}
            >
              <div className="space-y-4 lg:space-y-6">
                <div className="inline-block">
                  <span className="from-secondary/90 to-primary/90 rounded-full bg-linear-to-r px-3 py-2 text-xs font-medium text-white shadow-lg sm:px-4 sm:text-sm">
                    ✨ Advanced Filtering
                  </span>
                </div>

                <h2 className="text-2xl leading-tight font-bold text-gray-900 sm:text-3xl lg:text-4xl xl:text-5xl">
                  <span className="from-secondary to-primary bg-linear-to-r bg-clip-text text-transparent">Customizable</span>
                  <br />
                  <span className="text-gray-800">Search Filters</span>
                </h2>

                <p className="mx-auto max-w-lg text-base leading-relaxed text-gray-600 sm:text-lg lg:mx-0">
                  Narrow down freelancers by location, pricing, experience, or ratings to find the perfect match for your project needs.
                </p>

                {/* Feature highlights */}
                <div className="mx-auto grid max-w-[310px] grid-cols-2 gap-4 pt-4 text-xs min-[400px]:text-base md:gap-6 lg:max-w-none lg:gap-4">
                  <div
                    className={`flex items-center gap-3 transition-all delay-500 duration-500 md:justify-end md:pr-2 lg:justify-start lg:pr-0 ${
                      isFiltersVisible ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
                    }`}
                  >
                    <div className="h-2 w-2 rounded-full bg-teal-500"></div>
                    <span className="font-medium text-gray-700">Location Based</span>
                  </div>
                  <div
                    className={`flex items-center gap-3 transition-all delay-600 duration-500 ${
                      isFiltersVisible ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
                    }`}
                  >
                    <div className="h-2 w-2 rounded-full bg-green-500"></div>
                    <span className="font-medium text-gray-700">Price Range</span>
                  </div>
                  <div
                    className={`flex items-center gap-3 transition-all delay-700 duration-500 md:justify-end lg:justify-start ${
                      isFiltersVisible ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
                    }`}
                  >
                    <div className="h-2 w-2 rounded-full bg-yellow-500"></div>
                    <span className="font-medium text-gray-700">Experience Level</span>
                  </div>
                  <div
                    className={`flex items-center gap-3 transition-all delay-800 duration-500 ${
                      isFiltersVisible ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
                    }`}
                  >
                    <div className="h-2 w-2 rounded-full bg-purple-500"></div>
                    <span className="font-medium text-gray-700">Top Rated</span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div
                className={`flex flex-col gap-3 pt-3 transition-all delay-900 duration-700 sm:flex-row sm:gap-4 md:justify-center lg:justify-start lg:pt-6 ${
                  isFiltersVisible ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0'
                }`}
              >
                <Link href={`/auth/register/#buyer`}>
                  <Button className="group from-secondary to-primary transform rounded-full bg-linear-to-r px-6 py-3 text-base font-semibold text-white shadow-xl transition-all duration-300 hover:scale-105 hover:text-white hover:shadow-2xl sm:px-8 sm:py-5 sm:text-lg">
                    <span className="mr-2 text-white">🔍</span>
                    <span className="text-white">Find a Freelancer</span>
                  </Button>
                </Link>

                <Link href={'/auth/register/#seller'}>
                  <Button
                    variant="outline"
                    className="border-primary transform rounded-full border-2 px-6 py-3 text-base font-semibold text-gray-800 shadow-lg transition-transform duration-300 hover:scale-105 hover:bg-gray-800 hover:text-white hover:shadow-xl sm:px-8 sm:py-4.5 sm:text-lg"
                  >
                    <span className="mr-2">💼</span>
                    <span>Become a Freelancer</span>
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default SearchFiltersSection
