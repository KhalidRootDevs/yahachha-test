'use client'

import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { motion, useReducedMotion, Variants } from 'framer-motion'
import { useEffect, useState } from 'react'
import PricingCard from './pricing-card'

export default function SubscriptionHome() {
  const shouldReduceMotion = useReducedMotion()
  const [isMobile, setIsMobile] = useState(false)
  const [tabValue, setTabValue] = useState('monthly')
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768)
    }

    checkMobile()
    window.addEventListener('resize', checkMobile)
    return () => window.removeEventListener('resize', checkMobile)
  }, [])

  const blurStyle = {
    background: 'rgba(255, 255, 255, 0.26)',
    borderRadius: '46px',
    boxShadow: '0 4px 30px rgba(0, 0, 0, 0.1)',
    backdropFilter: 'blur(10.4px)',
    WebkitBackdropFilter: 'blur(10.4px)'
  }

  // Responsive animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        duration: shouldReduceMotion ? 0.3 : 0.6,
        staggerChildren: shouldReduceMotion ? 0.1 : 0.2
      }
    }
  }

  const blurElementVariants = {
    hidden: {
      opacity: 0,
      scale: shouldReduceMotion ? 1 : 0.8,
      y: shouldReduceMotion ? 0 : 50
    },
    visible: {
      opacity: isMobile ? 0.7 : 1,
      scale: 1,
      y: 0,
      transition: {
        duration: shouldReduceMotion ? 0.3 : 0.8,
        ease: 'easeOut'
      }
    }
  }

  const floatingAnimation = shouldReduceMotion
    ? {}
    : {
        y: isMobile ? [-5, 5, -5] : [-10, 10, -10],
        transition: {
          duration: isMobile ? 8 : 6,
          repeat: Number.POSITIVE_INFINITY,
          ease: 'easeInOut'
        }
      }

  const textVariants = {
    hidden: {
      opacity: 0,
      y: shouldReduceMotion ? 0 : 30
    },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: shouldReduceMotion ? 0.3 : 0.6,
        ease: 'easeOut'
      }
    }
  }

  const tabsVariants = {
    hidden: {
      opacity: 0,
      scale: shouldReduceMotion ? 1 : 0.9,
      y: shouldReduceMotion ? 0 : 20
    },
    visible: {
      opacity: 1,
      scale: 1,
      y: 0,
      transition: {
        duration: shouldReduceMotion ? 0.3 : 0.5,
        delay: shouldReduceMotion ? 0.2 : 0.8,
        ease: 'easeOut'
      }
    }
  }

  const pricingCardVariants = {
    hidden: {
      opacity: 0,
      y: shouldReduceMotion ? 0 : isMobile ? 50 : 100,
      scale: shouldReduceMotion ? 1 : 0.9
    },
    visible: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: {
        duration: shouldReduceMotion ? 0.3 : 0.8,
        delay: shouldReduceMotion ? 0.3 : 1,
        ease: 'easeOut'
      }
    }
  }

  // SVG path animation variants
  const pathVariants = {
    hidden: {
      pathLength: 0,
      opacity: 0
    },
    visible: {
      pathLength: 1,
      opacity: 0.15,
      transition: {
        pathLength: {
          duration: shouldReduceMotion ? 1 : 3,
          ease: 'easeInOut'
        },
        opacity: {
          duration: shouldReduceMotion ? 0.3 : 0.5,
          ease: 'easeOut'
        }
      }
    }
  }

  const svgVariants = {
    hidden: {
      opacity: 0,
      scale: shouldReduceMotion ? 1 : 0.95
    },
    visible: {
      opacity: 1,
      scale: 1,
      transition: {
        duration: shouldReduceMotion ? 0.3 : 0.8,
        ease: 'easeOut'
      }
    }
  }

  return (
    <motion.div
      className="relative min-h-screen w-full overflow-hidden rounded-lg pb-10"
      initial="hidden"
      animate="visible"
      variants={containerVariants}
    >
      <motion.div
        className="relative h-full overflow-hidden md:h-[600px]"
        style={{
          background: 'linear-gradient(90deg,rgba(2, 61, 84, 1) 0%, rgba(2, 149, 138, 1) 39%, rgba(150, 221, 165, 1) 100%)'
        }}
        initial={{ opacity: 0, scale: shouldReduceMotion ? 1 : 1.1 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: shouldReduceMotion ? 0.3 : 1.2, ease: 'easeOut' }}
      >
        {/* Animated SVG Background */}
        <motion.div className="absolute inset-0 z-0 flex items-center justify-center" variants={svgVariants as Variants}>
          <motion.svg
            width="100%"
            height="100%"
            viewBox="0 0 1920 513"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="h-full w-full object-cover"
            preserveAspectRatio="xMidYMid slice"
          >
            <motion.path
              d="M375.725 -163V204.812V375.003C375.725 388.258 386.47 399.003 399.725 399.003H524.912C538.167 399.003 548.912 388.258 548.912 375.003V269.549C548.912 256.294 538.167 245.549 524.912 245.549H338.187C324.932 245.549 314.187 256.294 314.187 269.549V786.72C314.187 799.975 303.442 810.72 290.187 810.72H-139M846.516 -121.081V207.311C846.516 220.566 857.262 231.311 870.516 231.311H1193.07C1206.32 231.311 1217.07 220.566 1217.07 207.311V153.272C1217.07 140.017 1227.81 129.272 1241.07 129.272H1692.41C1705.66 129.272 1716.41 140.017 1716.41 153.272V821.919C1716.41 835.174 1727.15 845.919 1740.41 845.919H1963M1544.98 -121.081L1544.15 257.196C1544.12 270.431 1533.39 281.144 1520.15 281.144H1302.6C1289.35 281.144 1278.6 291.889 1278.6 305.144V435.91C1278.6 449.165 1267.86 459.91 1254.6 459.91H977.33C964.075 459.91 953.33 470.656 953.33 483.91V668.861C953.33 682.115 964.075 692.861 977.33 692.861H1153.07C1166.32 692.861 1177.07 703.606 1177.07 716.861V845.919"
              stroke="white"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
              variants={pathVariants as Variants}
              initial="hidden"
              animate="visible"
            />

            {/* Additional animated elements for enhanced effect */}
            {!shouldReduceMotion && (
              <>
                {/* Glowing dots at key points */}
                <motion.circle
                  cx="375"
                  cy="204"
                  r="4"
                  fill="white"
                  initial={{ opacity: 0, scale: 0 }}
                  animate={{
                    opacity: [0, 0.8, 0],
                    scale: [0, 1.2, 0]
                  }}
                  transition={{
                    duration: 2,
                    delay: 1.5,
                    repeat: Number.POSITIVE_INFINITY,
                    repeatDelay: 3
                  }}
                />
                <motion.circle
                  cx="846"
                  cy="207"
                  r="4"
                  fill="white"
                  initial={{ opacity: 0, scale: 0 }}
                  animate={{
                    opacity: [0, 0.8, 0],
                    scale: [0, 1.2, 0]
                  }}
                  transition={{
                    duration: 2,
                    delay: 2,
                    repeat: Number.POSITIVE_INFINITY,
                    repeatDelay: 3
                  }}
                />
                <motion.circle
                  cx="1545"
                  cy="257"
                  r="4"
                  fill="white"
                  initial={{ opacity: 0, scale: 0 }}
                  animate={{
                    opacity: [0, 0.8, 0],
                    scale: [0, 1.2, 0]
                  }}
                  transition={{
                    duration: 2,
                    delay: 2.5,
                    repeat: Number.POSITIVE_INFINITY,
                    repeatDelay: 3
                  }}
                />
              </>
            )}
          </motion.svg>
        </motion.div>

        <div className="relative z-10 flex flex-col md:flex-row md:justify-between">
          {/* Left blur elements - Hidden on mobile for performance */}
          <div className="relative mt-20 hidden h-[600px] md:block">
            <motion.div
              style={blurStyle}
              className="absolute -left-10 z-5 h-full w-[150px] lg:w-[200px]"
              variants={blurElementVariants as Variants}
              animate={floatingAnimation as any}
            />
            <motion.div
              style={blurStyle}
              className="absolute top-20 left-12 z-4 h-full w-[150px] lg:left-20 lg:w-[200px]"
              variants={blurElementVariants as Variants}
              animate={{
                ...floatingAnimation,
                transition: {
                  ...floatingAnimation.transition,
                  delay: 1
                } as any
              }}
            />
            <motion.div
              style={blurStyle}
              className="absolute top-40 left-24 z-3 h-full w-[150px] lg:left-40 lg:w-[200px]"
              variants={blurElementVariants as Variants}
              animate={{
                ...floatingAnimation,
                transition: {
                  ...floatingAnimation.transition,
                  delay: 2
                } as any
              }}
            />
            <motion.div
              style={blurStyle}
              className="absolute top-60 left-36 z-2 h-full w-[150px] lg:left-60 lg:w-[200px]"
              variants={blurElementVariants as any}
              animate={{
                ...floatingAnimation,
                transition: {
                  ...floatingAnimation.transition,
                  delay: 3
                } as any
              }}
            />
          </div>

          {/* Center content */}
          <motion.div
            className="relative z-20 flex flex-col items-center justify-center gap-3 px-4 py-8 text-center md:mb-20 md:py-0"
            variants={containerVariants}
          >
            <motion.h2
              className="text-2xl leading-tight font-bold text-white sm:text-3xl md:text-4xl lg:text-5xl"
              variants={textVariants as Variants}
              whileHover={
                shouldReduceMotion
                  ? {}
                  : {
                      scale: isMobile ? 1.02 : 1.05,
                      transition: { duration: 0.2 }
                    }
              }
            >
              Plan that works best for your profile
            </motion.h2>

            <motion.p
              className="max-w-md text-sm text-white sm:text-base md:max-w-none md:text-lg lg:text-xl"
              variants={textVariants as any}
            >
              Choose the right for your profile. plan can be upgrade in the future
            </motion.p>

            <motion.div variants={tabsVariants as Variants} className="flex w-full max-w-sm justify-center md:max-w-none">
              <Tabs defaultValue="monthly" className="flex w-full justify-center md:w-[400px]">
                <TabsList className="grid h-10 w-full grid-cols-2 md:h-auto">
                  <TabsTrigger value="monthly" className="text-xs text-white md:text-sm" onClick={() => setTabValue('monthly')}>
                    Monthly
                  </TabsTrigger>
                  <TabsTrigger value="yearly" className="text-xs text-white md:text-sm" onClick={() => setTabValue('yearly')}>
                    Yearly
                  </TabsTrigger>
                </TabsList>
              </Tabs>
            </motion.div>
          </motion.div>

          {/* Right blur elements - Hidden on mobile for performance */}
          <div className="relative mt-20 hidden h-[600px] md:block">
            <motion.div
              style={blurStyle}
              className="absolute -right-10 z-5 h-full w-[150px] lg:w-[200px]"
              variants={blurElementVariants as Variants}
              animate={{
                ...floatingAnimation,
                transition: {
                  ...floatingAnimation.transition,
                  delay: 0.5
                } as any
              }}
            />
            <motion.div
              style={blurStyle}
              className="absolute top-20 right-12 z-4 h-full w-[150px] lg:right-20 lg:w-[200px]"
              variants={blurElementVariants as any}
              animate={{
                ...floatingAnimation,
                transition: {
                  ...floatingAnimation.transition,
                  delay: 1.5
                } as any
              }}
            />
            <motion.div
              style={blurStyle}
              className="absolute top-40 right-24 z-3 h-full w-[150px] lg:right-40 lg:w-[200px]"
              variants={blurElementVariants as Variants}
              animate={{
                ...floatingAnimation,
                transition: {
                  ...floatingAnimation.transition,
                  delay: 2.5
                } as any
              }}
            />
            <motion.div
              style={blurStyle}
              className="absolute top-60 right-36 z-2 h-full w-[150px] lg:right-60 lg:w-[200px]"
              variants={blurElementVariants as Variants}
              animate={{
                ...floatingAnimation,
                transition: {
                  ...floatingAnimation.transition,
                  delay: 3.5
                } as any
              }}
            />
          </div>
        </div>
      </motion.div>

      {/* Pricing card with responsive positioning */}
      <motion.div
        className="relative right-0 bottom-0 left-0 z-10 mt-4 md:bottom-32 md:mt-0 md:block"
        variants={pricingCardVariants as Variants}
      >
        <PricingCard plan={tabValue} />
      </motion.div>
    </motion.div>
  )
}
