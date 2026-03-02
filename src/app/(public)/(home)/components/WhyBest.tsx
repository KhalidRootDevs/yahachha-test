'use client'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { motion, useInView } from 'framer-motion'
import Image from 'next/image'
import Link from 'next/link'
import { useRef } from 'react'

interface WhyBestCardProps {
  number: string
  image: string
  icon: string
  description: string
  title: string
  index: number
}

const data = [
  {
    number: '01',
    image: '/images/why-we-are-best/1.webp',
    icon: '/images/semicolon.svg',
    description:
      'From photography and graphic design to IT, marketing, and content writing — Yaha Chha connects you with the right freelancers for every type of project, all in one trusted Nepali platform.',
    title: 'Wide Range of Services'
  },
  {
    number: '02',
    image: '/images/why-we-are-best/2.webp',
    icon: '/images/semicolon.svg',
    description:
      'Post jobs in just a few clicks, apply instantly as a freelancer, and manage everything with our built-in chat, file sharing, and secure payments — all designed to make freelancing simple and stress-free.',
    title: 'Easy-to-Use Platform'
  },
  {
    number: '03',
    image: '/images/why-we-are-best/3.webp',
    icon: '/images/semicolon2.svg',
    description:
      'Every client and freelancer on Yaha Chha goes through KYC verification, ensuring genuine users, secure projects, and top-quality results you can trust.',
    title: 'Verified Professionals'
  }
]

const WhyBestCard = ({ number, image, icon, description, title, index }: WhyBestCardProps) => {
  const cardRef = useRef(null)
  const isInView = useInView(cardRef, { once: true, margin: '-50px' })

  return (
    <motion.div
      ref={cardRef}
      className={cn(
        'flex max-w-full flex-col gap-4 rounded-2xl bg-[#F4F3F3] p-4 sm:max-w-md sm:gap-6 sm:p-6',
        index === 1 && 'flex-col-reverse'
      )}
      initial={{ opacity: 0, y: 50, scale: 0.9 }}
      animate={isInView ? { opacity: 1, y: 0, scale: 1 } : { opacity: 0, y: 50, scale: 0.9 }}
      transition={{
        duration: 0.6,
        delay: index * 0.2,
        ease: 'easeOut'
      }}
      whileHover={{
        scale: 1.02,
        y: -5,
        transition: { duration: 0.2 }
      }}
    >
      <motion.div
        className={cn('flex flex-col items-center gap-3 sm:gap-4 md:flex-row lg:flex-col xl:flex-row', index >= 1 && 'md:flex-row-reverse')}
        initial={{ opacity: 0 }}
        animate={isInView ? { opacity: 1 } : { opacity: 0 }}
        transition={{ duration: 0.4, delay: index * 0.2 + 0.2 }}
      >
        <motion.img
          src={image || '/placeholder.svg'}
          alt="Why we Best"
          className="h-auto w-full rounded-lg object-cover sm:h-[170px] md:w-[220px] lg:w-[270px] 2xl:w-[280px]"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={isInView ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.8 }}
          transition={{ duration: 0.5, delay: index * 0.2 + 0.3 }}
          whileHover={{ scale: 1.05 }}
          loading="lazy"
        />
        <motion.h2
          className="text-opacity-10 mt-2 text-4xl font-bold text-[#023D54] italic sm:mt-0 sm:text-5xl 2xl:text-6xl"
          initial={{ opacity: 0, scale: 0.5, rotate: -10 }}
          animate={isInView ? { opacity: 0.1, scale: 1, rotate: 0 } : { opacity: 0, scale: 0.5, rotate: -10 }}
          transition={{
            duration: 0.6,
            delay: index * 0.2 + 0.4,
            type: 'spring',
            stiffness: 200
          }}
        >
          {number}
        </motion.h2>
      </motion.div>

      <motion.div
        className={cn('flex items-center gap-3 sm:gap-4', index >= 2 && 'sm:flex-row-reverse')}
        initial={{ opacity: 0, x: index % 2 === 0 ? -20 : 20 }}
        animate={isInView ? { opacity: 1, x: 0 } : { opacity: 0, x: index % 2 === 0 ? -20 : 20 }}
        transition={{ duration: 0.5, delay: index * 0.2 + 0.5 }}
      >
        <motion.img
          src={icon || '/placeholder.svg'}
          alt=""
          className="h-4 w-4 shrink-0 sm:h-5 sm:w-5"
          initial={{ opacity: 0, rotate: -180 }}
          animate={isInView ? { opacity: 1, rotate: 0 } : { opacity: 0, rotate: -180 }}
          transition={{ duration: 0.4, delay: index * 0.2 + 0.6 }}
          loading="lazy"
        />
        <motion.h2
          className="text-sm sm:text-base"
          initial={{ opacity: 0 }}
          animate={isInView ? { opacity: 1 } : { opacity: 0 }}
          transition={{ duration: 0.4, delay: index * 0.2 + 0.7 }}
        >
          {description}
        </motion.h2>
      </motion.div>

      <motion.div
        className="w-full"
        initial={{ opacity: 0, y: 20 }}
        animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
        transition={{ duration: 0.4, delay: index * 0.2 + 0.8 }}
      >
        <h1 className="text-xl font-bold sm:text-2xl md:text-3xl">{title}</h1>
      </motion.div>
    </motion.div>
  )
}

export default function WhyBest() {
  const headerRef = useRef(null)
  const communicationRef = useRef(null)
  const isHeaderInView = useInView(headerRef, { once: true, margin: '-100px' })
  const isCommunicationInView = useInView(communicationRef, { once: true, margin: '-100px' })

  return (
    <div className="mx-auto max-w-7xl overflow-hidden px-4 lg:overflow-visible lg:px-0 xl:px-8 2xl:px-0">
      <div className="py-8 sm:py-12 md:px-2">
        <motion.div
          ref={headerRef}
          className="grid grid-cols-1 gap-6 sm:gap-8 md:gap-10 lg:grid-cols-2"
          initial={{ opacity: 0, y: 30 }}
          animate={isHeaderInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
          transition={{ duration: 0.6 }}
        >
          <motion.h1
            className="text-2xl font-bold sm:text-3xl md:text-4xl"
            initial={{ opacity: 0, x: -30 }}
            animate={isHeaderInView ? { opacity: 1, x: 0 } : { opacity: 0, x: -30 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            Why We are the Best Choice for Freelancers and Clients
          </motion.h1>
          {/* <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={isHeaderInView ? { opacity: 1, x: 0 } : { opacity: 0, x: 30 }}
            transition={{ duration: 0.6, delay: 0.4 }}
          >
            <motion.p
              className="mb-4 text-base sm:text-lg md:text-xl"
              initial={{ opacity: 0 }}
              animate={isHeaderInView ? { opacity: 1 } : { opacity: 0 }}
              transition={{ duration: 0.4, delay: 0.6 }}
            >
              Why settle for less when you can have the best? We offer verified professionals, affordable pricing, and an easy-to-use
              platform to connect you with skilled freelancers for all your needs.
            </motion.p>
            <motion.div
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              initial={{ opacity: 0, y: 20 }}
              animate={isHeaderInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
              transition={{ duration: 0.4, delay: 0.8 }}
            >
              <Link href="/auth/register">
                <Button variant="default" className="w-full sm:w-auto">
                  Get started
                </Button>
              </Link>
            </motion.div>
          </motion.div> */}
        </motion.div>

        <motion.div
          className="my-8 grid grid-cols-1 gap-6 sm:my-10 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3"
          initial={{ opacity: 0 }}
          animate={isHeaderInView ? { opacity: 1 } : { opacity: 0 }}
          transition={{ duration: 0.6, delay: 1 }}
        >
          {data.map((item, index) => (
            <WhyBestCard key={index} {...item} index={index} />
          ))}
        </motion.div>

        <motion.div
          ref={communicationRef}
          className="mt-12 grid grid-cols-1 items-center gap-8 sm:mt-16 md:mt-20 md:grid-cols-2 md:gap-5"
          initial={{ opacity: 0, y: 50 }}
          animate={isCommunicationInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 50 }}
          transition={{ duration: 0.8 }}
        >
          <motion.div
            className="order-2 md:order-1"
            initial={{ opacity: 0, x: -50 }}
            animate={isCommunicationInView ? { opacity: 1, x: 0 } : { opacity: 0, x: -50 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <motion.h1
              className="text-2xl font-semibold sm:text-3xl md:text-4xl"
              initial={{ opacity: 0, y: 20 }}
              animate={isCommunicationInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
              transition={{ duration: 0.4, delay: 0.4 }}
            >
              Direct Communication Made Easy
            </motion.h1>
            <motion.p
              className="my-3 text-base sm:my-4 sm:text-lg md:text-xl"
              initial={{ opacity: 0, y: 20 }}
              animate={isCommunicationInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
              transition={{ duration: 0.4, delay: 0.6 }}
            >
              Connect, Collaborate, and Finalize Details Seamlessly with Your Freelancer.
            </motion.p>
            <motion.div
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              initial={{ opacity: 0, y: 20 }}
              animate={isCommunicationInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
              transition={{ duration: 0.4, delay: 0.8 }}
            >
              <Link href="/auth/register">
                <Button className="w-full sm:w-auto">Join now</Button>
              </Link>
            </motion.div>
          </motion.div>

          <motion.div
            className="order-1 flex justify-center md:order-2 md:justify-end"
            initial={{ opacity: 0, x: 50, scale: 0.8 }}
            animate={isCommunicationInView ? { opacity: 1, x: 0, scale: 1 } : { opacity: 0, x: 50, scale: 0.8 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            whileHover={{ scale: 1.05, rotate: 2 }}
          >
            <Image
              src="/images/direct-communication/project-status.png"
              alt="Direct Communication Made Easy"
              className="h-auto w-full max-w-[350px] object-contain md:h-[370px] md:max-w-none"
              width={692}
              height={372}
              loading="lazy"
            />
          </motion.div>
        </motion.div>
      </div>
    </div>
  )
}
