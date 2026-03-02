'use client'

import SubscriptionLoading from '@/components/loading-skeleton/seller/SubscriptionLoading'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { useAuth } from '@/hooks/use-auth'
import { round } from '@/lib/utils'
import { sellerRoutes } from '@/routes/routes'
import { useGetSubscriptionsQuery } from '@/store/features/subscription/subscriptionApi'
import { motion, useReducedMotion, Variants } from 'framer-motion'
import { Check } from 'lucide-react'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { canBuyPackage } from './subscriptionUpgrade'

export default function PricingCard({ plan }: { plan: string }) {
  const shouldReduceMotion = useReducedMotion()
  const [isMobile, setIsMobile] = useState(false)
  const { user } = useAuth()
  const { data: subscriptionData, isLoading: subscriptionDataLoading } = useGetSubscriptionsQuery({})

  // Filter subscriptionData to only include plans matching the 'plan' prop (e.g., 'monthly' or 'yearly')
  const filteredPlans = subscriptionData?.filter((p: any) => p.durationType === plan) ?? []

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768)
    }

    checkMobile()
    window.addEventListener('resize', checkMobile)
    return () => window.removeEventListener('resize', checkMobile)
  }, [])

  const cardVariants = {
    hidden: {
      opacity: 0,
      y: shouldReduceMotion ? 0 : isMobile ? 10 : 20
    },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: shouldReduceMotion ? 0.3 : 0.5,
        ease: 'easeOut'
      }
    }
  }

  const staggerContainer = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: shouldReduceMotion ? 0.05 : 0.1
      }
    }
  }

  return (
    <motion.div className="mx-auto max-w-7xl px-4" variants={staggerContainer} initial="hidden" animate="visible">
      {subscriptionDataLoading ? (
        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-4 md:grid-cols-2 md:gap-6 lg:grid-cols-3">
          {[1, 2, 3].map(i => (
            <SubscriptionLoading key={i} />
          ))}
        </div>
      ) : filteredPlans?.length ? (
        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-4 md:grid-cols-2 md:gap-6 lg:grid-cols-3">
          {filteredPlans?.map((plan: any, index: number) => {
            const canBuy = canBuyPackage(subscriptionData, user?.sellerSubscriptions, plan?.id)
            return (
              <motion.div
                key={plan.id}
                variants={cardVariants as Variants}
                whileHover={
                  shouldReduceMotion
                    ? {}
                    : {
                        scale: isMobile ? 1.02 : 1.05,
                        transition: { duration: 0.2 }
                      }
                }
                whileTap={shouldReduceMotion ? {} : { scale: 0.98 }}
                className={`${isMobile && index === 2 ? 'md:col-span-2 md:mx-auto md:max-w-md lg:col-span-1' : ''}`}
              >
                <Card
                  className={`relative flex h-full flex-col justify-between ${plan.proBadge ? 'border-primary border-2 shadow-lg' : ''}`}
                >
                  {plan.proBadge && (
                    <motion.div
                      className="absolute -top-2 left-1/2 -translate-x-1/2 transform md:-top-3"
                      initial={{ opacity: 0, y: shouldReduceMotion ? 0 : -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: shouldReduceMotion ? 0.2 : 0.5 }}
                    >
                      <span className="bg-primary rounded-full px-2 py-1 text-xs font-medium text-white md:px-3 md:text-sm">
                        Most Popular
                      </span>
                    </motion.div>
                  )}

                  <div>
                    <CardHeader className="pb-4 text-center md:pb-6">
                      <CardTitle className="text-lg font-bold md:text-xl">{plan.title}</CardTitle>
                      <CardDescription className="text-xs md:text-sm">
                        {plan.discount > 0
                          ? `Save ${plan.discountType === 'flat' ? `NPR ${plan.discount.toFixed(2)}` : `${plan.discount.toFixed(2)}%`}!`
                          : 'Perfect for getting started'}
                      </CardDescription>
                      <div className="mt-2 flex items-center justify-center gap-2 md:mt-4">
                        {plan.discount > 0 && (
                          <span className="text-md md:text-md font-semibold text-gray-400 line-through">
                            {plan.currency} {plan.price}
                          </span>
                        )}
                        <span className="text-xl font-bold md:text-2xl">
                          {plan.currency} {(plan.salePrice ?? plan.price).toFixed(2)}
                        </span>
                        <span className="text-primary text-sm md:text-base">/{plan.durationType === 'yearly' ? 'year' : 'month'}</span>
                      </div>
                    </CardHeader>

                    <CardContent className="pb-4 md:pb-6">
                      <ul className="space-y-2 md:space-y-3">
                        {[
                          { label: 'Pro Badge', enabled: plan.proBadge },
                          { label: `${plan.connectsGranted} Bid`, enabled: true },
                          { label: `Platform Fee ${round(plan.platformFee)}%`, enabled: true },
                          { label: `${plan.portfolioProjects} Portfolio Projects`, enabled: true },
                          { label: `Service Limit: ${plan.serviceLimit}`, enabled: true },
                          { label: `Profile Views: ${plan.profileViewsDays}`, enabled: true },
                          // { label: 'Social Explore Views', enabled: plan.socialExploreViews  },
                          // { label: 'Interaction Views', enabled: plan.socialExploreInteractionViews },
                          // { label: 'Performance Trends', enabled: plan.socialExplorePerformanceTrends },
                          { label: 'Proposal Shortlist', enabled: plan.proposalShortlistStatus },
                          { label: 'Number of Applicants', enabled: plan.postNumberOfApplicants },
                          { label: 'Bidding Insights', enabled: plan.postBiddingInsights },
                          // { label: 'Post Trends', enabled: plan.postTrends },
                          { label: 'Custom Alerts', enabled: plan.customAlerts },
                          { label: 'Buyer Response Time', enabled: plan.buyerResponseTime },
                          { label: 'Advanced Analytics', enabled: plan.advancedProfileAnalytics },
                          { label: 'Job Alerts', enabled: plan.jobAlerts },
                          { label: `Profile Views Duration: ${plan.durationType}`, enabled: true }
                        ]
                          .filter(item => item.enabled)
                          .map((item, i) => (
                            <motion.li
                              key={item.label}
                              className="flex items-center gap-2"
                              initial={{ opacity: 0, x: shouldReduceMotion ? 0 : -10 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ delay: shouldReduceMotion ? 0.1 + i * 0.05 : 0.3 + i * 0.05 }}
                            >
                              <Check className="h-3 w-3 shrink-0 text-green-500 md:h-4 md:w-4" />
                              <span className="text-xs md:text-sm">{item.label}</span>
                            </motion.li>
                          ))}
                      </ul>
                    </CardContent>
                  </div>

                  <CardFooter className="pt-0">
                    {user?.sellerSubscriptions?.some((sub: any) => sub.subscriptionId === plan.id) ? (
                      <Button
                        className={`h-9 w-full text-sm md:h-10 md:text-base ${plan.proBadge ? 'bg-primary' : ''}`}
                        variant={plan.proBadge ? 'default' : 'outline'}
                        disabled={user?.sellerSubscriptions?.some((sub: any) => sub.subscriptionId === plan.id)}
                      >
                        Current Plan
                      </Button>
                    ) : canBuy ? (
                      <Link
                        href={sellerRoutes.subscription(plan.id)}
                        className={`h-9 w-full text-sm md:h-10 md:text-base ${plan.proBadge ? 'bg-primary hover:bg-primary/60 rounded-md' : ''}`}
                      >
                        <Button
                          className={`h-9 w-full text-sm md:h-10 md:text-base ${plan.proBadge ? 'bg-primary hover:bg-primary/60 rounded-md' : ''}`}
                          variant={plan.proBadge ? 'default' : 'outline'}
                        >
                          Get Started
                        </Button>
                      </Link>
                    ) : (
                      <Button
                        className={`h-9 w-full text-sm md:h-10 md:text-base ${plan.proBadge ? 'bg-primary hover:bg-primary/60 rounded-md' : ''}`}
                        variant={plan.proBadge ? 'default' : 'outline'}
                        disabled={true}
                      >
                        Get Started
                      </Button>
                    )}
                  </CardFooter>
                </Card>
              </motion.div>
            )
          })}
        </div>
      ) : (
        <div className="mt-38 flex flex-col items-center justify-center py-20 text-center text-gray-600">
          <h2 className="text-xl font-semibold">No Subscription Plans Available</h2>
          <p className="mt-2 max-w-sm text-sm text-gray-500">
            It looks like we don't have any subscription plans available at the moment. Please check back later or contact support if you
            think this is an error.
          </p>
        </div>
      )}
    </motion.div>
  )
}
