'use client'

import { Button } from '@/components/ui/button'
import { motion } from 'framer-motion'
import { Briefcase } from 'lucide-react'
import Link from 'next/link'

export default function JoinCTA() {
  return (
    <motion.section
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7 }}
      viewport={{ once: true, amount: 0.3 }}
      className="rounded-lg bg-black px-4 py-6 text-white md:px-8 md:py-8 lg:py-10 xl:py-12"
    >
      <div className="container mx-auto">
        <div className="grid grid-cols-1 items-center gap-4 md:grid-cols-12 md:gap-7 lg:gap-8">
          {/* Left column - Heading */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            viewport={{ once: true }}
            className="md:col-span-3"
          >
            <h2 className="text-2xl leading-tight font-bold sm:text-3xl lg:text-4xl xl:text-5xl 2xl:text-6xl">
              Join us
              <br />
              Now!
            </h2>
          </motion.div>

          {/* Middle column - For clients */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.4 }}
            viewport={{ once: true }}
            className="flex flex-col space-y-4 md:col-span-4 md:space-y-6"
          >
            <p className="text-gray-300 md:text-lg">Connect with skilled professionals and bring your ideas to life today!</p>
            <div className="relative">
              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                <Button className="bg-primary relative z-10 h-[43px] w-[200px] rounded-md border-none text-base font-medium text-white md:text-lg">
                  <Link href="auth/register#buyer">Find a Freelancer</Link>
                </Button>
                <motion.div
                  animate={{
                    x: [0, 4, 0],
                    y: [0, 4, 0]
                  }}
                  transition={{
                    duration: 2,
                    repeat: Number.POSITIVE_INFINITY,
                    repeatType: 'reverse'
                  }}
                  className="absolute top-2 left-2 z-5 h-[43px] w-[200px] rounded-md border border-[#02958A]"
                ></motion.div>
              </motion.div>
            </div>
          </motion.div>

          {/* Divider */}
          <motion.div
            initial={{ opacity: 0, scaleY: 0 }}
            whileInView={{ opacity: 0.2, scaleY: 1 }}
            transition={{ duration: 0.7 }}
            viewport={{ once: true }}
            className="col-span-1 mx-auto hidden h-full w-px bg-white lg:block"
            style={{ transformOrigin: 'top' }}
          ></motion.div>

          {/* Right column - For freelancers */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.6 }}
            viewport={{ once: true }}
            className="flex flex-col space-y-4 md:col-span-4 md:space-y-6"
          >
            <p className="text-gray-300 md:text-lg">Showcase your talent, find clients, and grow your freelance career with ease.</p>
            <div className="relative">
              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                <Button className="relative z-10 h-[43px] w-[200px] rounded-md border-none bg-white text-base font-medium text-black hover:bg-gray-100 md:text-lg">
                  <Link href="auth/register#seller" className="flex items-center justify-center gap-2">
                    <Briefcase className="h-4 w-4" />
                    <span>Become a Freelancer</span>
                  </Link>
                </Button>
                <motion.div
                  animate={{
                    x: [0, 4, 0],
                    y: [0, 4, 0]
                  }}
                  transition={{
                    duration: 2,
                    repeat: Number.POSITIVE_INFINITY,
                    repeatType: 'reverse',
                    delay: 0.5
                  }}
                  className="absolute top-2 left-2 z-5 h-[43px] w-[200px] rounded-md border border-[#02958A]"
                ></motion.div>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </div>
    </motion.section>
  )
}
