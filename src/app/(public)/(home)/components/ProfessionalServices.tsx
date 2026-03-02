'use client'
import { Button } from '@/components/ui/button'
import { IAllCategory } from '@/types'
import { motion, useInView, Variants } from 'framer-motion'
import Link from 'next/link'
import { useRef } from 'react'

export default function ProfessionalServices({ data }: { data: IAllCategory[] }) {
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true, margin: '-100px' })

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.2
      }
    }
  }

  const itemVariants = {
    hidden: { opacity: 0, y: 30, scale: 0.9 },
    visible: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: {
        duration: 0.5,
        ease: 'easeOut'
      }
    }
  }

  const headerVariants = {
    hidden: { opacity: 0, y: -20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.6,
        ease: 'easeOut'
      }
    }
  }

  return (
    <div className="mx-auto max-w-7xl overflow-hidden px-4 lg:overflow-visible lg:px-0 xl:px-8 2xl:px-0">
      <motion.div
        id="service"
        className="py-6 sm:py-12 md:px-2 2xl:px-0"
        ref={ref}
        initial="hidden"
        animate={isInView ? 'visible' : 'hidden'}
      >
        <motion.div
          className="flex flex-col gap-4 pt-4 pb-8 min-[500px]:flex-row min-[500px]:items-center min-[500px]:justify-between"
          variants={headerVariants as Variants}
          transition={{ delay: 0.2 }}
        >
          <motion.h2 className="text-textPrimary text-xl font-bold sm:text-2xl" variants={headerVariants as Variants}>
            Explore Our Range of Professional Services
          </motion.h2>
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={isInView ? { opacity: 1, x: 0 } : { opacity: 0, x: 30 }}
            transition={{ duration: 0.6, delay: 0.4 }}
          >
            <Link href="/services">
              <Button variant="outline" className="text-primary w-full min-[500px]:w-auto">
                Explore Services
              </Button>
            </Link>
          </motion.div>
        </motion.div>

        <motion.div className="grid grid-cols-1 gap-3 min-[500px]:grid-cols-2 md:grid-cols-3 lg:grid-cols-4" variants={containerVariants}>
          {data?.map(service => (
            <motion.div
              key={service?.id}
              variants={itemVariants as Variants}
              whileHover={{
                scale: 1.05,
                rotate: -3,
                transition: { duration: 0.2 }
              }}
              whileTap={{ scale: 0.95 }}
            >
              <Link href={`/services/#${service?.id}`}>
                <motion.div
                  className="group flex h-full w-full cursor-pointer items-center justify-center rounded-md bg-white from-[#023D54] to-[#02958A] p-4 shadow-sm transition-all duration-300 hover:-rotate-3 hover:bg-linear-to-tr"
                  whileHover={{
                    boxShadow: '0 10px 25px rgba(0,0,0,0.1)',
                    y: -5
                  }}
                >
                  <p className="text-center text-base font-medium group-hover:text-white sm:text-lg">{service?.name}</p>
                </motion.div>
              </Link>
            </motion.div>
          ))}
        </motion.div>
      </motion.div>
    </div>
  )
}
