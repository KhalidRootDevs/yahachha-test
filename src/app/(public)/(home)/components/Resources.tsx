'use client'
import { motion, useInView, Variants } from 'framer-motion'
import Image from 'next/image'
import { useRef } from 'react'

type ResourceData = { id: number; title: string; description: string }
const mockResourceData: ResourceData[] = [
  {
    id: 1,
    title: 'Freelancer Success Guide',
    description: ' Step-by-step strategies to start freelancing in Nepal, build a strong profile, and land your first projects.'
  },
  {
    id: 2,
    title: 'Smart Client Hiring Tips',
    description: 'Learn how to write the perfect job post, evaluate proposals, and select the right freelancer for your project.'
  },
  {
    id: 3,
    title: 'Secure Payments',
    description: 'Understand how Yaha Chha’s secure payment system protects both clients and freelancers from fraud or disputes.'
  },
  {
    id: 4,
    title: 'Growing Your Freelance Career',
    description: 'Discover proven methods to increase earnings, win repeat clients, and grow your reputation on Yaha Chha.'
  }
]
export default function Resources() {
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true, margin: '-100px' })

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.3
      }
    }
  }

  const itemVariants = {
    hidden: { opacity: 0, x: 30 },
    visible: {
      opacity: 1,
      x: 0,
      transition: {
        duration: 0.6,
        ease: 'easeOut'
      }
    }
  }

  return (
    <motion.div
      id="resources-section"
      className="mx-auto max-w-(--breakpoint-xl) overflow-hidden px-4 py-10 sm:px-6 sm:py-16 md:py-20 lg:overflow-visible xl:px-10 2xl:px-0"
      ref={ref}
      initial="hidden"
      animate={isInView ? 'visible' : 'hidden'}
    >
      <motion.div
        className="grid grid-cols-1 gap-6 sm:gap-8 md:grid-cols-2 md:gap-10"
        initial={{ opacity: 0, y: 30 }}
        animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
        transition={{ duration: 0.8 }}
      >
        <motion.h1
          className="max-w-[500px] text-3xl font-bold capitalize sm:text-4xl"
          initial={{ opacity: 0, x: -30 }}
          animate={isInView ? { opacity: 1, x: 0 } : { opacity: 0, x: -30 }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          Resources you may find interesting!
        </motion.h1>
        <motion.p
          className="text-textSecondary text-base font-medium sm:text-lg md:place-self-center"
          initial={{ opacity: 0, x: 30 }}
          animate={isInView ? { opacity: 1, x: 0 } : { opacity: 0, x: 30 }}
          transition={{ duration: 0.6, delay: 0.4 }}
        >
          Discover a curated section of resources to boost your knowledge and keep you ahead in your field
        </motion.p>
      </motion.div>

      <motion.div
        className="mt-8 flex flex-col gap-6 sm:mt-10 sm:gap-4 lg:flex-row"
        initial={{ opacity: 0, y: 50 }}
        animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 50 }}
        transition={{ duration: 0.8, delay: 0.6 }}
      >
        <motion.div
          className="flex w-full justify-center lg:w-auto lg:justify-start"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={isInView ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.8 }}
          transition={{ duration: 0.8, delay: 0.8 }}
          whileHover={{ scale: 1.02 }}
        >
          <Image
            src="/images/resources.webp"
            alt="Resources image"
            className="h-auto w-full max-w-[500px] rounded-lg object-cover lg:max-w-none"
            width={424}
            height={445}
            loading="lazy"
          />
        </motion.div>

        <motion.div className="flex w-full flex-col justify-between gap-4 sm:gap-0" variants={containerVariants}>
          {mockResourceData?.map(item => (
            <motion.div
              key={item?.id}
              className="py-2 sm:py-0"
              variants={itemVariants as Variants}
              whileHover={{ x: 10, transition: { duration: 0.2 } }}
            >
              <motion.div
                className="grid grid-cols-1 items-center gap-4 sm:grid-cols-7 sm:gap-6 md:gap-10"
                initial={{ opacity: 0 }}
                animate={isInView ? { opacity: 1 } : { opacity: 0 }}
                transition={{ duration: 0.4, delay: 1 + item?.id * 0.1 }}
              >
                <motion.div
                  className="text-textSecondary text-opacity-80 col-span-1 mx-auto flex h-12 w-12 items-center justify-center rounded-full border-2 border-gray-400 text-xl font-light sm:mx-0 sm:h-16 sm:w-16 sm:text-2xl"
                  whileHover={{
                    scale: 1.1,
                    borderColor: '#02958A',
                    color: '#02958A'
                  }}
                  transition={{ duration: 0.2 }}
                >
                  <h2>0{item?.id}</h2>
                </motion.div>

                <motion.h1
                  className="col-span-1 text-center text-base font-medium capitalize sm:col-span-2 sm:text-left sm:text-lg"
                  initial={{ opacity: 0, y: 10 }}
                  animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
                  transition={{ duration: 0.3, delay: 1.1 + item?.id * 0.1 }}
                >
                  {item?.title}
                </motion.h1>

                <motion.p
                  className="text-textSecondary col-span-1 text-center text-sm font-normal sm:col-span-4 sm:text-left sm:text-base"
                  initial={{ opacity: 0, y: 10 }}
                  animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
                  transition={{ duration: 0.3, delay: 1.2 + item?.id * 0.1 }}
                >
                  {item?.description}
                </motion.p>
              </motion.div>
              <motion.hr
                className="mt-4 sm:mt-6"
                initial={{ scaleX: 0 }}
                animate={isInView ? { scaleX: 1 } : { scaleX: 0 }}
                transition={{ duration: 0.4, delay: 1.3 + item?.id * 0.1 }}
                style={{ transformOrigin: 'left' }}
              />
            </motion.div>
          ))}
        </motion.div>
      </motion.div>
    </motion.div>
  )
}
