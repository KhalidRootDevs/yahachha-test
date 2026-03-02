'use client'

import { motion } from 'framer-motion'

interface Step {
  title: string
  description: string
  image: string
  imagePosition: 'left' | 'right'
}

export default function StepsToSuccess() {
  const fadeInUp = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 }
  }

  const staggerContainer = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2
      }
    }
  }

  const imageAnimation = {
    hidden: { opacity: 0, scale: 0.95 },
    visible: {
      opacity: 1,
      scale: 1,
      transition: { duration: 0.7 }
    }
  }

  return (
    <section className="pt-2 pb-2 md:py-10">
      <div className="mx-auto max-w-(--breakpoint-xl)">
        {/* Header Section */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.3 }}
          variants={staggerContainer}
          className="mb-5 block text-center sm:mb-12 md:mb-8 md:hidden md:text-left xl:mb-16"
        >
          <motion.h2 variants={fadeInUp} className="mb-2 text-2xl font-bold sm:mb-5 sm:text-3xl md:mb-3 md:text-4xl xl:text-5xl">
            How It Works
            {/* <br className="hidden sm:block" />
            Success */}
          </motion.h2>
          <motion.p variants={fadeInUp} className="mx-auto max-w-[430px] text-base sm:text-lg md:mx-0">
            Simple Steps to Success
          </motion.p>
        </motion.div>

        {/* Steps Layout - Mobile First */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.1 }}
          variants={staggerContainer}
          className="space-y-6 md:space-y-6 lg:space-y-8 xl:space-y-10"
        >
          {/* Step 1 - Browse Services */}
          <motion.div variants={fadeInUp} className="md:hidden">
            <motion.img
              variants={imageAnimation}
              whileHover={{ scale: 1.03 }}
              src={'/images/about-us/step-1.webp'}
              alt="Browse Services"
              className="mb-4 h-auto w-full rounded-lg"
            />
            <motion.h3 variants={fadeInUp} className="mt-4 mb-2 text-xl font-bold sm:text-2xl">
              Browse Services
            </motion.h3>
            <motion.p variants={fadeInUp} className="text-base sm:text-lg">
              Explore job categories tailored for the Nepali market.
            </motion.p>
          </motion.div>

          {/* Step 2 - Connect with Freelancers */}
          <motion.div variants={fadeInUp} className="md:hidden">
            <motion.img
              variants={imageAnimation}
              whileHover={{ scale: 1.03 }}
              src={'/images/about-us/step-2.webp'}
              alt="Connect with Freelancers"
              className="mb-4 h-auto w-full rounded-lg"
            />
            <motion.h3 variants={fadeInUp} className="mt-4 mb-2 text-xl font-bold sm:text-2xl">
              Hire Freelancers
            </motion.h3>
            <motion.p variants={fadeInUp} className="text-base sm:text-lg">
              Post your project and connect with verified freelancers in Nepal.
            </motion.p>
          </motion.div>

          {/* Step 3 - Complete Your Project */}
          <motion.div variants={fadeInUp} className="md:hidden">
            <motion.img
              variants={imageAnimation}
              whileHover={{ scale: 1.03 }}
              src={'/images/about-us/step-3.webp'}
              alt="Complete Your Project"
              className="mb-4 h-auto w-full rounded-lg"
            />
            <motion.h3 variants={fadeInUp} className="mt-4 mb-2 text-xl font-bold sm:text-2xl">
              Complete & Pay
            </motion.h3>
            <motion.p variants={fadeInUp} className="text-base sm:text-lg">
              Release secure payments only after successful project delivery.
            </motion.p>
          </motion.div>

          {/* Desktop Layout - Hidden on Mobile */}
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.1 }}
            variants={staggerContainer}
            className="hidden md:block"
          >
            <div className="grid grid-cols-2 grid-rows-2 gap-6 lg:gap-8">
              <motion.div variants={fadeInUp} className="col-start-1 row-start-1 my-16 hidden md:block">
                {/* Content moved to the top section for all screen sizes */}
                <motion.h2 variants={fadeInUp} className="mb-3 text-3xl font-bold sm:text-4xl md:text-5xl xl:mb-5">
                  How It Works
                  {/* <br className="hidden sm:block" />
                  Success */}
                </motion.h2>
                <motion.p variants={fadeInUp} className="mx-auto max-w-[430px] text-base sm:text-lg md:mx-0">
                  Simple Steps to Success
                </motion.p>
              </motion.div>

              {/* Step 2 Image */}
              <motion.div variants={fadeInUp} className="col-start-1 row-span-2 row-start-2 flex items-start justify-center">
                <motion.img
                  variants={imageAnimation}
                  whileHover={{ scale: 1.03 }}
                  transition={{ duration: 0.3 }}
                  src={'/images/about-us/step-2.webp'}
                  alt="Connect with Freelancers"
                  className="h-auto w-full rounded-lg"
                />
              </motion.div>

              {/* Step 1 */}
              <motion.div variants={fadeInUp} className="col-start-2 row-span-3 row-start-1 flex items-start justify-center">
                <div className="my-0">
                  <motion.img
                    variants={imageAnimation}
                    whileHover={{ scale: 1.03 }}
                    transition={{ duration: 0.3 }}
                    src={'/images/about-us/step-1.webp'}
                    alt="Browse Services"
                    className="h-auto w-full rounded-lg"
                  />
                  <motion.h3 variants={fadeInUp} className="mt-5 mb-3 text-xl font-bold sm:mt-7 sm:text-2xl">
                    Browse Services
                  </motion.h3>
                  <motion.p variants={fadeInUp} className="max-w-[430px] text-base sm:text-lg">
                    Explore job categories tailored for the Nepali market.
                  </motion.p>
                </div>
              </motion.div>
            </div>

            {/* Bottom Section */}
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.1 }}
              variants={staggerContainer}
              className="mt-8 flex flex-col gap-4 md:flex-row"
            >
              <motion.div variants={fadeInUp} className="max-w-full md:w-1/2">
                <div className="">
                  <motion.h3 variants={fadeInUp} className="mb-3 text-xl font-bold sm:text-2xl">
                    Hire Freelancers
                  </motion.h3>
                  <motion.p variants={fadeInUp} className="text-base sm:text-lg">
                    Post your project and connect with verified freelancers in Nepal.
                  </motion.p>
                </div>
              </motion.div>
              <motion.div variants={fadeInUp} className="flex-1">
                <motion.img
                  variants={imageAnimation}
                  whileHover={{ scale: 1.03 }}
                  transition={{ duration: 0.3 }}
                  src={'/images/about-us/step-3.webp'}
                  alt="Complete Your Project"
                  className="h-auto w-full rounded-lg"
                />
                <motion.h3 variants={fadeInUp} className="mt-5 mb-3 text-xl font-bold sm:mt-7 sm:text-2xl">
                  Complete & Pay
                </motion.h3>
                <motion.p variants={fadeInUp} className="max-w-[430px] text-base sm:text-lg">
                  Release secure payments only after successful project delivery.
                </motion.p>
              </motion.div>
            </motion.div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  )
}
