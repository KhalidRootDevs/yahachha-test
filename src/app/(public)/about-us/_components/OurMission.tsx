'use client'

import { motion, type Variants } from 'framer-motion'
import { CheckCircle, ShieldCheck, TrendingUp, Users } from 'lucide-react'

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.25 }
  }
}

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 30 },
  visible: (delay = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: 'easeOut', delay }
  })
}

export default function OurMission() {
  return (
    <section className="my-8 md:my-12 lg:my-14 2xl:my-16">
      <motion.div
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.2 }}
        variants={containerVariants}
        className="mx-auto grid max-w-7xl items-center gap-6 md:gap-8 lg:grid-cols-2 lg:gap-10 xl:gap-12"
      >
        {/* Left Content */}
        <motion.div variants={itemVariants} className="space-y-3 text-center md:space-y-4 lg:space-y-6 lg:text-left" custom={0}>
          <h2 className="text-2xl leading-snug font-bold text-gray-900 sm:text-3xl md:text-4xl">
            Empowering Nepali Freelancers, <br className="hidden md:block" /> Serving Nepali Businesses
          </h2>
          <p className="mx-auto max-w-xl text-base text-gray-600 sm:text-lg">
            We aim to make freelancing a reliable career path inside Nepal by helping youths find online jobs in Nepal and giving local
            clients access to verified, skilled professionals — without needing to outsource abroad.
          </p>
        </motion.div>

        {/* Right Stats */}
        <motion.div variants={itemVariants} className="grid w-full gap-4 sm:grid-cols-2 sm:gap-6 md:gap-8" custom={0.1}>
          <StatCard
            icon={<Users className="h-7 w-7 sm:h-8 sm:w-8" />}
            value="2000+"
            label="Registered Freelancers in Nepal"
            delay={0}
            bgColor="bg-primary"
          />
          <StatCard
            icon={<CheckCircle className="h-7 w-7 sm:h-8 sm:w-8" />}
            value="500+"
            label="Verified Nepali Clients"
            delay={0.2}
            bgColor="bg-secondary"
          />
          <StatCard
            icon={<ShieldCheck className="h-7 w-7 sm:h-8 sm:w-8" />}
            value="Secure"
            label="Payments with secure System"
            delay={0.4}
            bgColor="bg-secondary"
          />
          <StatCard
            icon={<TrendingUp className="h-7 w-7 sm:h-8 sm:w-8" />}
            value="Diverse"
            label="Jobs across IT, Design, Marketing & More"
            delay={0.6}
            bgColor="bg-primary"
          />
        </motion.div>
      </motion.div>
    </section>
  )
}

interface StatCardProps {
  icon: React.ReactNode
  value: string
  label: string
  delay?: number
  bgColor?: string
}

function StatCard({ icon, value, label, delay = 0, bgColor }: StatCardProps) {
  return (
    <motion.div
      custom={delay}
      variants={itemVariants}
      whileHover={{ scale: 1.05, y: -5 }}
      className={`flex flex-col items-center rounded-2xl p-6 text-center shadow-md ${bgColor} text-white`}
    >
      <div className="mb-3 text-white">{icon}</div>
      <motion.h3
        animate={{ scale: [1, 1.1, 1] }}
        transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
        className="text-2xl font-bold sm:text-3xl"
      >
        {value}
      </motion.h3>
      <p className="mt-1 text-sm sm:text-base">{label}</p>
    </motion.div>
  )
}
