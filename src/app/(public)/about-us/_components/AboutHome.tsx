'use client'

import { motion, Variants } from 'framer-motion'
import JoinCTA from './JoinCTA'
import OurMission from './OurMission'
import StepsToSuccess from './StepsToSuccess'

export default function AboutHome() {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.3
      }
    }
  }

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6 } }
  }

  return (
    <motion.div variants={containerVariants} initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.1 }}>
      <motion.div variants={itemVariants as Variants}>
        <OurMission />
      </motion.div>
      <motion.div variants={itemVariants as Variants}>
        <StepsToSuccess />
      </motion.div>
      <motion.div variants={itemVariants as Variants}>
        <JoinCTA />
      </motion.div>
    </motion.div>
  )
}
