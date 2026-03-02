'use client'

import Avatar from '@/components/shared/Avatar'
import { Button } from '@/components/ui/button'
import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useState } from 'react'

const HeroSection = ({ sellerData }: { sellerData: any }) => {
  const [currentSlide, setCurrentSlide] = useState(0)

  const professionals = [
    {
      title: 'Professional Photography',
      subtitle: 'Capture perfect moments',
      image: '/images/hero/professional-photography.webp',
      category: 'Photography',
      serviceText: 'Photography Services'
    },
    {
      title: 'Makeup Artist',
      subtitle: 'Transform your look',
      image: '/images/hero/makeup-artist.webp',
      category: 'Makeup Artist',
      serviceText: 'Makeup Artists'
    },
    {
      title: 'Video Production',
      subtitle: 'Create stunning visuals',
      image: '/images/hero/video-production.webp',
      category: 'Video Production',
      serviceText: 'Video Production'
    },
    {
      title: 'Web Development',
      subtitle: 'Build digital solutions',
      image: '/images/hero/web-development.webp',
      category: 'Web Development',
      serviceText: 'Web Development'
    },
    {
      title: 'Graphic Design',
      subtitle: 'Creative visual designs',
      image: '/images/hero/graphic-design.webp',
      category: 'Graphic Design',
      serviceText: 'Graphic Design'
    },
    {
      title: 'Marketing Services',
      subtitle: 'Grow your business',
      image: '/images/hero/marketing-services.webp',
      category: 'Marketing',
      serviceText: 'Marketing Services'
    }
  ]

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide(prev => (prev + 1) % professionals.length)
    }, 3000)
    return () => clearInterval(timer)
  }, [])

  return (
    <section className="from-primary/10 relative flex flex-col overflow-hidden bg-linear-to-br via-green-100 to-teal-100 pt-8 pb-12 sm:py-12 md:py-8 xl:px-8 xl:py-12 2xl:px-0 2xl:py-20">
      {/* Background */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {/* Side bubble - positioned to show only half */}
        {/* Left side bubble */}
        <div className="from-primary/5 absolute top-24 -left-32 h-64 w-64 rounded-full bg-linear-to-br to-green-300/15 backdrop-blur-sm"></div>
        <div className="absolute top-1/3 -left-20 h-40 w-40 rounded-full bg-linear-to-br from-green-300/20 to-teal-300/20 backdrop-blur-sm"></div>
        <div className="to-primary/5 absolute bottom-32 -left-24 h-48 w-48 rounded-full bg-linear-to-br from-teal-300/18 backdrop-blur-sm [animation-delay:1s]"></div>

        {/* Right side bubble */}
        <div className="absolute top-16 -right-28 h-56 w-56 rounded-full bg-linear-to-br from-teal-300/16 to-green-300/16 backdrop-blur-sm"></div>
        <div className="from-primary/9 absolute top-2/3 -right-16 h-32 w-32 rounded-full bg-linear-to-br to-green-300/22 backdrop-blur-sm"></div>
        <div className="to-primary/5 absolute -right-20 bottom-20 h-40 w-40 rounded-full bg-linear-to-br from-green-300/18 backdrop-blur-sm"></div>

        {/* Top and bottom edge bubble */}
        <div className="from-primary/5 absolute -top-16 left-1/4 h-32 w-32 rounded-full bg-linear-to-br to-teal-300/20 backdrop-blur-sm"></div>
        <div className="to-primary/5 absolute -top-20 right-1/3 h-40 w-40 rounded-full bg-linear-to-br from-green-300/17 backdrop-blur-sm"></div>
        <div className="absolute -bottom-24 left-1/3 h-48 w-48 rounded-full bg-linear-to-br from-teal-300/19 to-green-300/19 backdrop-blur-sm"></div>

        {/* Center area - smaller bubble for subtle depth */}
        <div className="absolute top-1/2 left-1/4 h-24 w-24 -translate-y-1/2 transform rounded-full bg-linear-to-br from-green-200/10 to-teal-200/10 backdrop-blur-sm"></div>
        <div className="to-primary/4 absolute top-1/2 right-1/4 h-32 w-32 -translate-y-1/2 transform rounded-full bg-linear-to-br from-teal-300/12 backdrop-blur-sm"></div>

        {/* Background gradient circles */}
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute top-20 left-10 h-96 w-96 rounded-full bg-teal-200/8 blur-3xl"></div>
          <div className="absolute right-10 bottom-20 h-80 w-80 rounded-full bg-green-200/10 blur-3xl"></div>
          <div className="absolute top-1/2 left-1/3 h-64 w-64 rounded-full bg-yellow-200/6 blur-2xl"></div>
          <div className="absolute bottom-1/3 left-1/4 h-48 w-48 rounded-full bg-purple-200/8 blur-3xl"></div>
          <div className="absolute top-1/4 right-1/3 h-72 w-72 rounded-full bg-blue-200/6 blur-3xl"></div>
        </div>
      </div>

      <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-1 items-center overflow-hidden px-4 pb-8 lg:overflow-visible lg:px-0">
        <div className="flex w-full flex-col-reverse items-center gap-8 md:gap-12 lg:grid lg:grid-cols-2 lg:gap-8">
          {/* Left Content */}
          <div className="space-y-4 text-center md:space-y-6 lg:text-left 2xl:space-y-8">
            {/* Title and subtitle sections */}
            <div className="space-y-2 lg:space-y-3">
              <h1 className="text-2xl leading-tight font-bold text-gray-800 sm:text-3xl lg:text-4xl">
                <span className="mb-1 block">Discover</span>
                <div className="relative h-10 overflow-visible sm:h-12 lg:h-16">
                  {professionals.map((professional, index) => (
                    <span
                      key={index}
                      className={`from-secondary via-primary to-primary/80 absolute top-0 left-0 block w-full transform bg-linear-to-r bg-clip-text font-extrabold text-transparent transition-all duration-700 ease-in-out ${
                        index === currentSlide
                          ? 'translate-x-0 opacity-100'
                          : index < currentSlide
                            ? '-translate-x-full opacity-0'
                            : 'translate-x-full opacity-0'
                      }`}
                      style={{
                        lineHeight: '1.1',
                        paddingTop: '2px',
                        paddingBottom: '2px'
                      }}
                    >
                      {professional.serviceText}
                    </span>
                  ))}
                </div>
                <span className="-mt-2 block text-xl font-semibold text-gray-700 capitalize sm:text-2xl lg:text-3xl">
                  For Your Every Need!
                </span>
              </h1>

              <p className="mx-auto max-w-lg px-2 text-base leading-relaxed text-gray-600 sm:text-lg lg:mx-0">
                Welcome to Yaha Chha – Nepal’s first all-in-one freelancing marketplace. From creatives to tech pros, find trusted Nepali
                experts, post your project, and get work done securely.
              </p>
            </div>

            {/* Statistics */}
            <div className="flex items-center justify-center space-x-8 sm:space-x-12 lg:justify-start">
              <div className="text-center">
                <div className="text-secondary text-2xl font-bold sm:text-3xl lg:text-4xl">2000+</div>
                <div className="text-sm text-gray-600 sm:text-base">Freelancers</div>
              </div>
              <div className="text-center">
                <div className="text-primary text-2xl font-bold sm:text-3xl lg:text-4xl">400+</div>
                <div className="text-sm text-gray-600 sm:text-base">Buyers</div>
              </div>
            </div>

            {/* CTA Button - Updated text */}
            <div className="flex flex-col items-center justify-center gap-4 md:flex-row lg:justify-start">
              <Link href={`/auth/register/#buyer`}>
                <Button className="group from-secondary to-primary hover:secondary hover:to-primary flex h-[44.5px] transform items-center justify-center gap-2 rounded-[30px] bg-linear-to-r px-6 text-base text-[15px] font-semibold text-white shadow-xl transition-all duration-300 hover:scale-105 hover:shadow-2xl sm:text-lg">
                  🔍 Find a Freelancer
                </Button>
              </Link>

              <Link href={'/auth/register/#seller'}>
                <Button
                  variant="outline"
                  className="border-primary flex h-[44.5px] transform rounded-full border-2 px-6 text-base font-semibold text-gray-800 shadow-lg transition-transform duration-300 hover:scale-105 hover:bg-gray-800 hover:text-white hover:shadow-xl sm:py-4.5 sm:text-lg"
                >
                  👋 Become a Freelancer
                </Button>
              </Link>
            </div>

            {/* Profile Circles */}
            {sellerData?.length > 0 ? (
              <div className="flex items-center justify-center space-x-3 pt-4 lg:justify-start xl:pt-2 2xl:pt-4">
                <div className="flex -space-x-2">
                  {sellerData.map((seller: any) =>
                    seller.user.avatar != '' ? (
                      <div key={seller.id} className="h-12 w-12 overflow-hidden rounded-full border-2 border-white shadow-lg">
                        <Avatar
                          className="h-full w-full ring-4 ring-gray-100"
                          src={seller.user.avatar}
                          name={seller.user.name}
                          fallbackClassName="text-xl font-semibold"
                        />

                        {/* <Image
                          src={buildImagePath(seller.user.avatar)}
                          alt={seller.user.name?.charAt(0).toUpperCase()}
                          width={40}
                          height={40}
                          className="flex h-full w-full items-center justify-center bg-gray-700 object-cover text-white"
                        /> */}
                        {/* <ImageHandle
                        imageUrl={buildImagePath(seller.user.avatar)}
                        alt={seller.user.name}
                        className="h-full w-full object-cover"
                      /> */}
                      </div>
                    ) : (
                      <></>
                    )
                  )}
                  {/* <div className="h-12 w-12 overflow-hidden rounded-full border-2 border-white shadow-lg">
                <img
                  src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face"
                  alt="User 1"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="h-12 w-12 overflow-hidden rounded-full border-2 border-white shadow-lg">
                <img
                  src="https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&h=150&fit=crop&crop=face"
                  alt="User 2"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="h-12 w-12 overflow-hidden rounded-full border-2 border-white shadow-lg">
                <img
                  src="https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face"
                  alt="User 3"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="h-12 w-12 overflow-hidden rounded-full border-2 border-white shadow-lg">
                <img
                  src="https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop&crop=face"
                  alt="User 4"
                  className="h-full w-full object-cover"
                />
              </div> */}
                </div>
                <div className="ml-4 text-xs text-gray-600 sm:text-sm">
                  <span className="font-semibold">Join 2000+</span> professionals already on board
                </div>
              </div>
            ) : (
              <></>
            )}
          </div>

          {/* Right Content - Enhanced Wave Animation Container */}
          <div className="relative mt-4 flex h-full items-center justify-center lg:mt-0">
            <div className="relative h-62.5 w-75 sm:h-80 sm:w-100 lg:h-100 lg:w-125">
              {/* Multi-layer Wave Borders */}
              <div
                className="from-primary/50 via-primary/70 to-secondary/80 absolute inset-0 scale-105 rotate-3 transform bg-linear-to-br"
                style={{
                  borderRadius: '60% 40% 30% 70% / 60% 30% 70% 40%',
                  animation: 'wave-flow 6s ease-in-out infinite'
                }}
              ></div>

              <div
                className="from-primary/40 via-primary/70 to-secondary/80 absolute inset-1 scale-100 -rotate-2 transform bg-linear-to-br"
                style={{
                  borderRadius: '55% 45% 35% 65% / 55% 35% 65% 45%',
                  animation: 'wave-flow 8s ease-in-out infinite reverse'
                }}
              ></div>

              <div
                className="from-primary/40 via-primary/70 to-secondary/80 absolute inset-2 scale-95 rotate-1 transform bg-linear-to-br"
                style={{
                  borderRadius: '50% 50% 40% 60% / 50% 40% 60% 50%',
                  animation: 'net-wave 10s ease-in-out infinite'
                }}
              ></div>

              {/* Inner organic container that holds the image */}
              <div
                className="absolute inset-4 rotate-1 transform overflow-hidden"
                style={{
                  borderRadius: '50% 50% 40% 60% / 50% 40% 60% 50%'
                }}
              >
                {/* Slideshow container */}
                <div
                  className="relative h-full w-full overflow-hidden"
                  style={{
                    borderRadius: '50% 50% 40% 60% / 50% 40% 60% 50%'
                  }}
                >
                  {professionals.map((professional, index) => (
                    <div
                      key={index}
                      className={`absolute inset-0 transition-all duration-1000 ease-in-out ${
                        index === currentSlide
                          ? 'translate-x-0 transform opacity-100'
                          : index < currentSlide
                            ? '-translate-x-full transform opacity-0'
                            : 'translate-x-full transform opacity-0'
                      }`}
                    >
                      <Image
                        src={professional.image}
                        alt={`${professional.title} - Freelance Service in Nepal`}
                        priority={index === 0}
                        fill
                        className="h-full w-full object-cover"
                        style={{
                          borderRadius: '50% 50% 40% 60% / 50% 40% 60% 50%'
                        }}
                        quality={70}
                      />

                      <div className="absolute right-0 bottom-8 left-0 flex justify-center">
                        <div className="text-sm font-extrabold tracking-wide text-white drop-shadow-[0_4px_8px_rgba(0,0,0,0.8)] [text-shadow:2px_2px_4px_rgb(0_0_0/80%),-2px_-2px_4px_rgb(0_0_0/80%),2px_-2px_4px_rgb(0_0_0/80%),-2px_2px_4px_rgb(0_0_0/80%)] sm:text-lg lg:text-2xl">
                          {professional.category}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Enhanced Wave Effects */}
              <div
                className="absolute -inset-6 scale-110 transform bg-linear-to-br from-teal-300/15 via-green-300/15 to-emerald-400/15"
                style={{
                  borderRadius: '65% 35% 25% 75% / 65% 25% 75% 35%',
                  animation: 'net-wave 12s ease-in-out infinite, pulse 3s ease-in-out infinite'
                }}
              ></div>

              <div
                className="absolute -inset-8 scale-115 transform bg-linear-to-br from-teal-200/10 via-green-200/10 to-emerald-300/10"
                style={{
                  borderRadius: '70% 30% 20% 80% / 70% 30% 20% 80%',
                  animation: 'wave-flow 14s ease-in-out infinite reverse'
                }}
              ></div>
            </div>

            {/* Slide Indicators */}
            <div className="absolute -bottom-12 left-1/2 hidden -translate-x-1/2 transform space-x-2 lg:flex xl:bottom-4 2xl:-bottom-12">
              {professionals.map((_, index) => (
                <div
                  key={index}
                  className={`h-2 w-2 rounded-full transition-all sm:h-3 sm:w-3 ${
                    index === currentSlide ? 'from-secondary to-primary bg-linear-to-r' : 'bg-linear-to-r from-white/50 to-gray-300/50'
                  }`}
                ></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default HeroSection
