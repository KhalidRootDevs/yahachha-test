'use client'
import { GetSettings } from '@/lib/getSettingsData'
import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'

export default function MobileAppV2() {
  const googlePlay = GetSettings()?.androidDownloadUrl
  const appStore = GetSettings()?.iosDownloadUrl
  const [isVisible, setIsVisible] = useState(false)
  const sectionRef = useRef<HTMLElement>(null)

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true)
        }
      },
      { threshold: 0.1 }
    )

    if (sectionRef.current) {
      observer.observe(sectionRef.current)
    }

    return () => observer.disconnect()
  }, [])

  return (
    <section
      ref={sectionRef}
      className="from-primary/2 via-primary/3 to-primary/5 relative overflow-hidden bg-linear-to-br px-4 py-16 sm:px-0"
    >
      {/* Animated Background Elements */}
      <div className="absolute inset-0">
        <div className="from-primary/20 to-secondary/20 absolute -top-40 -right-40 h-80 w-80 animate-pulse rounded-full bg-linear-to-br blur-3xl"></div>
        <div
          className="from-secondary/20 to-primary/20 absolute -bottom-40 -left-40 h-80 w-80 animate-pulse rounded-full bg-linear-to-br blur-3xl"
          style={{ animationDelay: '2s' }}
        ></div>
      </div>

      {/* Floating Icons */}
      <div className="absolute inset-0 overflow-hidden">
        <div
          className={`text-primary/10 absolute top-20 left-10 transition-all duration-2000 ease-out ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'}`}
          style={{ transitionDelay: '500ms' }}
        >
          <svg className="h-16 w-16" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
          </svg>
        </div>
        <div
          className={`text-secondary/10 absolute top-32 right-20 transition-all duration-2000 ease-out ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'}`}
          style={{ transitionDelay: '800ms' }}
        >
          <svg className="h-12 w-12" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
          </svg>
        </div>
        <div
          className={`text-primary/10 absolute bottom-20 left-20 transition-all duration-2000 ease-out ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'}`}
          style={{ transitionDelay: '1100ms' }}
        >
          <svg className="h-14 w-14" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 17h-2v-2h2v2zm2.07-7.75l-.9.92C13.45 12.9 13 13.5 13 15h-2v-.5c0-1.1.45-2.1 1.17-2.83l1.24-1.26c.37-.36.59-.86.59-1.41 0-1.1-.9-2-2-2s-2 .9-2 2H8c0-2.21 1.79-4 4-4s4 1.79 4 4c0 .88-.36 1.68-.93 2.25z" />
          </svg>
        </div>
      </div>

      <div className="relative mx-auto max-w-7xl">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-2">
          {/* Content Section */}
          <div
            className={`space-y-10 text-center transition-all duration-1000 ease-out lg:text-left ${
              isVisible ? 'translate-y-0 opacity-100' : 'translate-y-12 opacity-0'
            }`}
            style={{ transitionDelay: '200ms' }}
          >
            {/* Main Heading */}
            <div className="space-y-5">
              <h2
                className={`text-4xl font-bold tracking-tight text-gray-900 transition-all duration-1000 ease-out sm:text-5xl lg:text-5xl ${
                  isVisible ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0'
                }`}
                style={{ transitionDelay: '400ms' }}
              >
                We Are On{' '}
                <span
                  className={`from-primary to-secondary bg-linear-to-r bg-clip-text text-transparent transition-all duration-1000 ease-out ${
                    isVisible ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0'
                  }`}
                  style={{ transitionDelay: '600ms' }}
                >
                  The Mobile App
                </span>{' '}
                For Easy Use
              </h2>
              <p
                className={`mx-auto max-w-2xl text-xl leading-relaxed text-gray-600 transition-all duration-1000 ease-out lg:mx-0 ${
                  isVisible ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0'
                }`}
                style={{ transitionDelay: '800ms' }}
              >
                All the same features in your phone app, available anytime, anywhere
              </p>
            </div>

            {/* Download Buttons */}
            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="w-full sm:w-44">
                <Link
                  href={googlePlay || '/'}
                  className="inline-flex w-full items-center justify-center rounded-lg bg-gray-800 px-4 py-2.5 text-white hover:bg-gray-700 focus:outline-none dark:bg-gray-700 dark:hover:bg-gray-600 dark:focus:ring-gray-700"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <svg className="me-3 size-5" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
                    <path
                      fill="currentColor"
                      d="M325.3 234.3L104.6 13l280.8 161.2-60.1 60.1zM47 0C34 6.8 25.3 19.2 25.3 35.3v441.3c0 16.1 8.7 28.5 21.7 35.3l256.6-256L47 0zm425.2 225.6l-58.9-34.1-65.7 64.5 65.7 64.5 60.1-34.1c18-14.3 18-46.5-1.2-60.8zM104.6 499l280.8-161.2-60.1-60.1L104.6 499z"
                    />
                  </svg>
                  <div className="text-left">
                    <div className="mb-1 text-xs">Get it on</div>
                    <div className="-mt-1 font-sans text-sm font-semibold">Google Play</div>
                  </div>
                </Link>
              </div>

              <div className="w-full sm:w-44">
                <Link
                  href={appStore || '/'}
                  className="inline-flex w-full items-center justify-center rounded-lg bg-gray-800 px-4 py-2.5 text-white hover:bg-gray-700 focus:outline-none dark:bg-gray-700 dark:hover:bg-gray-600 dark:focus:ring-gray-700"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <svg className="me-3 h-7 w-7" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 384 512">
                    <path
                      fill="currentColor"
                      d="M318.7 268.7c-.2-36.7 16.4-64.4 50-84.8-18.8-26.9-47.2-41.7-84.7-44.6-35.5-2.8-74.3 20.7-88.5 20.7-15 0-49.4-19.7-76.4-19.7C63.3 141.2 4 184.8 4 273.5q0 39.3 14.4 81.2c12.8 36.7 59 126.7 107.2 125.2 25.2-.6 43-17.9 75.8-17.9 31.8 0 48.3 17.9 76.4 17.9 48.6-.7 90.4-82.5 102.6-119.3-65.2-30.7-61.7-90-61.7-91.9zm-56.6-164.2c27.3-32.4 24.8-61.9 24-72.5-24.1 1.4-52 16.4-67.9 34.9-17.5 19.8-27.8 44.3-25.6 71.9 26.1 2 49.9-11.4 69.5-34.3z"
                    />
                  </svg>
                  <div className="text-left">
                    <div className="mb-1 text-xs">Download on the</div>
                    <div className="-mt-1 font-sans text-sm font-semibold">App Store</div>
                  </div>
                </Link>
              </div>
            </div>

            {/* Enhanced Features Grid */}
            <div
              className={`grid grid-cols-1 gap-4 pt-8 transition-all duration-1000 ease-out sm:grid-cols-2 lg:grid-cols-3 ${
                isVisible ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0'
              }`}
              style={{ transitionDelay: '1200ms' }}
            >
              <div className="group flex items-center space-x-3 rounded-lg bg-white p-4 backdrop-blur-sm transition-all duration-300 ease-out hover:shadow-lg">
                <div className="bg-primary/10 group-hover:bg-primary/20 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg transition-all duration-300">
                  <svg className="text-primary h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                </div>
                <div>
                  <div className="text-sm font-semibold text-gray-900">Lightning Fast</div>
                  <div className="text-[13px] text-gray-600">Optimized performance</div>
                </div>
              </div>

              <div className="group flex items-center space-x-3 rounded-lg bg-white p-4 backdrop-blur-sm transition-all duration-300 ease-out hover:shadow-lg">
                <div className="bg-secondary/10 group-hover:bg-secondary/20 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg transition-all duration-300">
                  <svg className="text-secondary h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                    />
                  </svg>
                </div>
                <div>
                  <div className="text-sm font-semibold text-gray-900">Strong Security</div>
                  <div className="text-[13px] text-gray-600">Your data is protected</div>
                </div>
              </div>

              <div className="group flex items-center space-x-3 rounded-lg bg-white p-4 backdrop-blur-sm transition-all duration-300 ease-out hover:shadow-lg">
                <div className="bg-primary/10 group-hover:bg-primary/20 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg transition-all duration-300">
                  <svg className="text-primary h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M15 17h5l-5 5v-5zM4.828 7l2.586 2.586a2 2 0 002.828 0L12.828 7H4.828z"
                    />
                  </svg>
                </div>
                <div>
                  <div className="text-sm font-semibold text-gray-900">Push Notification</div>
                  <div className="text-[13px] text-gray-600">Stay updated instantly</div>
                </div>
              </div>
            </div>
          </div>

          {/* Enhanced Image Section */}
          <div
            className={`flex justify-center transition-all duration-1000 ease-out lg:justify-end ${
              isVisible ? 'translate-y-0 opacity-100' : 'translate-y-12 opacity-0'
            }`}
            style={{ transitionDelay: '400ms' }}
          >
            <div className="relative">
              {/* Floating Cards */}
              <div
                className={`absolute top-0 left-0 z-10 rounded-xl bg-white/90 p-3 shadow-xl backdrop-blur-sm transition-all duration-1000 ease-out sm:-top-8 sm:-left-8 sm:rounded-2xl sm:p-4 ${
                  isVisible ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'
                }`}
                style={{ transitionDelay: '1000ms' }}
              >
                <div className="flex items-center space-x-3">
                  <div className="h-3 w-3 rounded-full bg-green-500"></div>
                  <span className="text-sm font-medium text-gray-700">Online</span>
                </div>
              </div>

              <div
                className={`absolute right-0 -bottom-8 z-10 rounded-xl bg-white/90 p-3 shadow-xl backdrop-blur-sm transition-all duration-1000 ease-out sm:rounded-2xl sm:p-4 2xl:-right-8 ${
                  isVisible ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'
                }`}
                style={{ transitionDelay: '1300ms' }}
              >
                <div className="flex items-center space-x-2">
                  <svg className="h-5 w-5 text-yellow-500" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                  <span className="text-sm font-medium text-gray-700">4.9 Rating</span>
                </div>
              </div>

              {/* Main Phone Image */}
              <div className="group relative">
                <Image
                  src="/images/mobile_app.webp"
                  alt="Mobile application preview"
                  className="relative h-auto w-full max-w-sm object-contain transition-all duration-700 ease-out group-hover:scale-105 sm:max-w-md lg:max-w-lg"
                  width={400}
                  height={500}
                  quality={90}
                  loading="lazy"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
