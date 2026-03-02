'use client'

import HtmlView from '@/components/shared/html-view/HtmlView'
import { useGetFaqsQuery } from '@/store/features/faq/faqApi'
import { AnimatePresence, motion, Variants } from 'framer-motion'
import { Minus, Plus } from 'lucide-react'
import { useState } from 'react'

interface FAQItem {
  question: string
  answer: string
}

export default function FAQSection() {
  const [openItems, setOpenItems] = useState<number[]>([0]) // First item open by default
  const { data: faqData, isLoading } = useGetFaqsQuery({})

  if (faqData?.length === 0) {
    return <></>
  }

  const toggleItem = (index: number) => {
    setOpenItems(prev => (prev.includes(index) ? prev.filter(item => item !== index) : [...prev, index]))
  }

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        duration: 0.6,
        staggerChildren: 0.1
      }
    }
  }

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.5,
        ease: 'easeOut'
      }
    }
  }

  const answerVariants = {
    hidden: {
      opacity: 0,
      height: 0,
      marginTop: 0
    },
    visible: {
      opacity: 1,
      height: 'auto',
      marginTop: 16,
      transition: {
        duration: 0.3,
        ease: 'easeOut'
      }
    },
    exit: {
      opacity: 0,
      height: 0,
      marginTop: 0,
      transition: {
        duration: 0.2,
        ease: 'easeIn'
      }
    }
  }

  const iconVariants = {
    closed: { rotate: 0 },
    open: { rotate: 45 }
  }

  return (
    <motion.section
      className="mx-auto w-full max-w-4xl px-4 py-12 md:py-16"
      initial="hidden"
      animate="visible"
      variants={containerVariants}
    >
      {/* Header */}
      <motion.div className="mb-12 text-center" variants={itemVariants as Variants}>
        <h2 className="mb-4 text-3xl font-bold text-gray-900 md:text-4xl lg:text-5xl">Not sure which plan is right for you?</h2>
        <p className="mx-auto max-w-2xl text-lg text-gray-600 md:text-xl">Not sure which plan is right for you? We've got answers.</p>
      </motion.div>

      {/* FAQ Items */}
      <motion.div className="space-y-4" variants={containerVariants}>
        {faqData?.map((item: FAQItem, index: number) => (
          <motion.div key={index} className="border-b border-gray-200 last:border-b-0" variants={itemVariants as Variants}>
            <motion.button
              className="group flex w-full items-center justify-between rounded-md px-2 py-6 text-left"
              onClick={() => toggleItem(index)}
              whileHover={{ backgroundColor: 'rgba(0, 0, 0, 0.02)' }}
              transition={{ duration: 0.2 }}
            >
              <h3 className="group-hover:text-primary pr-4 text-lg font-semibold text-gray-900 transition-colors duration-200 md:text-xl">
                {item.question}
              </h3>

              <motion.div
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-teal-500"
                variants={iconVariants}
                animate={openItems.includes(index) ? 'open' : 'closed'}
                transition={{ duration: 0.2 }}
              >
                {openItems.includes(index) ? <Minus className="h-4 w-4 text-white" /> : <Plus className="h-4 w-4 text-white" />}
              </motion.div>
            </motion.button>

            <AnimatePresence>
              {openItems.includes(index) && (
                <motion.div
                  variants={answerVariants as Variants}
                  initial="hidden"
                  animate="visible"
                  exit="exit"
                  className="overflow-hidden px-2"
                >
                  <div className="pr-12 pb-6">
                    <p className="leading-relaxed text-gray-600">
                      <HtmlView content={item.answer} />
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        ))}
      </motion.div>

      {/* Contact Section */}
      <motion.div className="mt-12 border-t border-gray-200 pt-8 text-center" variants={itemVariants as Variants}>
        <p className="text-lg text-gray-600">
          Still have questions? You can{' '}
          <motion.a
            href="/contact-us"
            className="hover:text-primary font-medium text-teal-500 underline decoration-2 underline-offset-2"
            whileHover={{ scale: 1.02 }}
            transition={{ duration: 0.2 }}
          >
            Contact With Us
          </motion.a>{' '}
          anytime
        </p>
      </motion.div>
    </motion.section>
  )
}
