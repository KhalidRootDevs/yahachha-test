'use client'

import AboutHome from '@/app/(public)/about-us/_components/AboutHome'
import { motion } from 'framer-motion'

export default function Page() {
  return (
    <div className="py-10 sm:py-12 md:py-16 lg:py-20">
      {/* Top section with heading and description */}
      <div className="mx-auto my-6 grid w-full max-w-(--breakpoint-xl) grid-cols-1 gap-6 px-4 sm:my-8 sm:px-6 md:my-10 md:grid-cols-2 md:gap-5 md:px-8">
        {/* Heading */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="text-3xl font-bold sm:text-4xl md:text-5xl lg:text-6xl"
        >
          Yaha Chha – Nepal’s First Freelancing & Online Jobs Platform.
        </motion.div>

        {/* Icon and description */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.3 }}
          className="flex flex-col justify-between gap-4 font-medium md:gap-0"
        >
          <motion.img
            whileHover={{ scale: 1.05, rotate: 5 }}
            transition={{ type: 'spring', stiffness: 300 }}
            src="/images/about-us-icon.png"
            alt="About us icon"
            className="size-8 object-cover sm:h-20 sm:w-20 md:size-12 lg:size-14 xl:size-16"
          />
          <motion.p className="text-base font-normal sm:text-lg md:pt-5">
            <span className="font-bold">Yaha Chha</span> is Nepal’s first homegrown{' '}
            <span className="font-bold">freelancing and online jobs marketplace</span>, designed to connect Nepali clients with talented
            Nepali freelancers. Our mission is to create local employment opportunities by building a trusted and transparent platform where
            businesses, startups, and individuals in Nepal can easily hire skilled professionals.
          </motion.p>
        </motion.div>
      </div>

      {/* Banner image */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.8, delay: 0.5 }}
        className="w-full overflow-hidden"
      >
        <motion.img
          whileInView={{ scale: 1.03 }}
          transition={{ duration: 8, ease: 'easeInOut', repeat: Number.POSITIVE_INFINITY, repeatType: 'reverse' }}
          src="/images/about-us/hero.webp"
          alt="About us banner"
          className="h-auto w-full object-cover"
        />
      </motion.div>

      {/* AboutHome component */}
      <div className="mx-auto mt-8 max-w-(--breakpoint-xl) px-4 sm:mt-10 sm:px-6 md:mt-12 md:px-8">
        <AboutHome />
      </div>
    </div>
  )
}
