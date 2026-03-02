'use client'
import ProButton from '@/components/pages/seller/pro-button'
import VerifiedBadge from '@/components/pages/seller/verified-badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { formatPrice } from '@/lib/utils'
import { buildImagePath } from '@/utils/buildImagePath'
import { motion, useInView, Variants } from 'framer-motion'
import { Briefcase, MapPin, Wallet } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useRef, useState } from 'react'

// Mock data for sellers
// const mockSellersData = [
//   {
//     id: '1',
//     title: 'Full Stack Web Developer',
//     rate: '45',
//     isTopRated: true,
//     earned: '120K+',
//     contract: '12',
//     location: 'Kathmandu, Nepal',
//     bio: 'Full Stack Web Developer with expertise in building scalable web applications using modern technologies. Passionate about writing clean, maintainable code and delivering end-to-end solutions from front-end to back-end.',
//     hasProBadge: true,
//     boost: false,
//     verified: true,
//     user: {
//       name: 'Rajesh Sharma',
//       avatar: '/placeholder.svg?height=50&width=50&query=person'
//     },
//     categories: [
//       { id: '1', name: 'Web Development' },
//       { id: '2', name: 'React' },
//       { id: '3', name: 'Node.js' },
//       { id: '4', name: 'MongoDB' },
//       { id: '5', name: 'TypeScript' }
//     ]
//   },
//   {
//     id: '2',
//     title: 'Professional Wedding Photographer',
//     rate: '75',
//     hasProBadge: true,
//     boost: false,
//     verified: true,
//     isTopRated: false,
//     earned: '85K+',
//     contract: '9',
//     location: 'Pokhara, Nepal',
//     bio: 'Professional Wedding Photographer specializing in capturing timeless moments with creativity and elegance. Experienced in both candid and traditional styles, delivering high-quality photos that tell unique love stories.',
//     user: {
//       name: 'Priya Thapa',
//       avatar: '/placeholder.svg?height=50&width=50&query=woman'
//     },
//     categories: [
//       { id: '6', name: 'Photography' },
//       { id: '7', name: 'Wedding' },
//       { id: '8', name: 'Portrait' },
//       { id: '9', name: 'Event Photography' }
//     ]
//   },
//   {
//     id: '3',
//     earned: '200K+',
//     contract: '18',
//     location: 'Lalitpur, Nepal',
//     title: 'Digital Marketing Specialist',
//     bio: 'Digital Marketing Specialist with a proven track record in SEO, social media, and performance marketing. Skilled at driving brand growth and creating data-driven campaigns that engage audiences and deliver results.',
//     rate: '35',
//     hasProBadge: false,
//     boost: true,
//     verified: true,
//     isTopRated: true,
//     user: {
//       name: 'Amit Gurung',
//       avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&h=150&fit=crop&crop=face'
//     },
//     categories: [
//       { id: '10', name: 'Digital Marketing' },
//       { id: '11', name: 'SEO' },
//       { id: '12', name: 'Social Media' },
//       { id: '13', name: 'Content Marketing' },
//       { id: '14', name: 'Google Ads' }
//     ]
//   },
//   {
//     id: '4',
//     earned: '65K+',
//     contract: '7',
//     location: 'Bhaktapur, Nepal',
//     title: 'UI/UX Designer & Consultant',
//     bio: 'UI/UX Designer & Consultant focused on crafting intuitive, user-centered digital experiences. Adept at combining design thinking with business strategy to create impactful interfaces that delight users.',
//     rate: '60',
//     hasProBadge: false,
//     boost: true,
//     verified: true,
//     isTopRated: true,
//     user: {
//       name: 'Sita Rai',
//       avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop&crop=face'
//     },
//     categories: [
//       { id: '15', name: 'UI Design' },
//       { id: '16', name: 'UX Design' },
//       { id: '17', name: 'Figma' },
//       { id: '18', name: 'Prototyping' }
//     ]
//   }
// ]

export default function Sellers({ sellerData }: { sellerData: any }) {
  const ref = useRef(null)
  const router = useRouter()
  const isInView = useInView(ref, { once: true, margin: '-100px' })
  const [expandedBioById, setExpandedBioById] = useState<Record<string, boolean>>({})

  // Use mock data instead of API call

  const isLoading = false
  if (sellerData?.length === 0) {
    return <></>
  }

  const getTopCategories = (categories = []) => {
    return categories.slice(0, 5)
  }

  const calculateCategoryBadgesCount = (categories: any[] = []) => {
    if (!categories || categories.length === 0) return 0

    // Sort categories by word length (ascending - shortest first)
    const sortedCategories = [...categories].sort((a, b) => {
      const aLength = (a?.name || '').length
      const bLength = (b?.name || '').length
      return aLength - bLength
    })

    const maxCharsPerLine = 30
    const maxLines = 2
    const maxTotalChars = maxCharsPerLine * maxLines

    let currentChars = 0
    let badgeCount = 0

    for (let i = 0; i < sortedCategories.length; i++) {
      const categoryName = sortedCategories[i]?.name || ''
      const estimatedBadgeWidth = categoryName.length

      // Check if adding this badge would exceed the character limit
      if (currentChars + estimatedBadgeWidth > maxTotalChars) {
        break
      }

      currentChars += estimatedBadgeWidth
      badgeCount++
    }

    return badgeCount
  }

  const getAvatarFallback = (name: string) => {
    if (!name) return 'U'
    return name
      .split(' ')
      .map((n: string) => n[0])
      .join('')
      .toUpperCase()
  }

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
    hidden: { opacity: 0, y: 30, scale: 0.95 },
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
  return (
    <motion.div
      className="grid grid-cols-1 py-7 md:py-12 lg:grid-cols-2 lg:py-16"
      ref={ref}
      initial="hidden"
      animate={isInView ? 'visible' : 'hidden'}
    >
      <motion.div
        className="mx-auto flex max-w-xl flex-col items-start gap-5 md:mb-8 lg:mx-0 lg:mb-6"
        initial={{ opacity: 0, x: -50 }}
        animate={isInView ? { opacity: 1, x: 0 } : { opacity: 0, x: -50 }}
        transition={{ duration: 0.8 }}
      >
        <motion.div
          className="mx-auto max-w-xl text-center lg:text-start"
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          <motion.h2
            className="mx-auto mb-3 max-w-md text-2xl font-bold md:mb-4 md:text-3xl lg:mx-0 lg:text-4xl"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={isInView ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.6, delay: 0.3 }}
          >
            Find Top-Tier Talent for Any Project
          </motion.h2>
          <motion.p
            className="my-3 text-base text-gray-600 md:text-lg lg:text-xl"
            initial={{ opacity: 0 }}
            animate={isInView ? { opacity: 1 } : { opacity: 0 }}
            transition={{ duration: 0.4, delay: 0.5 }}
          >
            No more endless searching. We've gathered the best freelance pros in one place—so you can find the right fit and get your
            project rolling in no time.
          </motion.p>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
          transition={{ duration: 0.4, delay: 0.7 }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <Link href={'/seller/profile'}>
            <Button className="mt-4 hidden md:mt-0 lg:block">Browse More Talents</Button>
          </Link>
        </motion.div>
      </motion.div>

      {isLoading ? (
        <motion.div
          className="col-span-1 flex min-h-50 items-center justify-center lg:col-span-2"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3 }}
        >
          <motion.div
            className="h-12 w-12 animate-spin rounded-full border-t-2 border-b-2 border-teal-500"
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Number.POSITIVE_INFINITY, ease: 'linear' }}
          />
        </motion.div>
      ) : (
        <motion.div className="grid grid-cols-1 gap-6 md:grid-cols-2" variants={containerVariants}>
          {sellerData?.map((seller: any, index: number) => {
            const location = seller?.user?.address.city || seller?.user?.address.country || ''

            // Sort categories by word length (ascending - shortest first)
            const sortedCategories = [...(seller.categories || [])].sort((a, b) => {
              const aLength = (a?.name || '').length
              const bLength = (b?.name || '').length
              return aLength - bLength
            })

            const categoryBadges = calculateCategoryBadgesCount(sortedCategories)

            return (
              <motion.div
                key={seller.id}
                variants={itemVariants as Variants}
                whileHover={{
                  // scale: 1.02,
                  y: -5,
                  transition: { duration: 0.2 }
                }}
              >
                <Card className="h-full gap-3 rounded-xl border border-gray-100 bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.06)] transition-shadow hover:shadow-[0_8px_24px_rgba(2,149,138,0.15)]">
                  <motion.div
                    className="group flex cursor-pointer items-start gap-4"
                    onClick={() => router.push('/auth/login')}
                    initial={{ opacity: 0 }}
                    animate={isInView ? { opacity: 1 } : { opacity: 0 }}
                    transition={{ duration: 0.4, delay: 0.5 + index * 0.1 }}
                  >
                    <motion.div whileHover={{ scale: 1.1 }} transition={{ duration: 0.2 }}>
                      {seller.boost ? (
                        <div className="relative size-12.5">
                          {/* Rotating border */}
                          <div className="animate-spin-slow absolute inset-0 rounded-full bg-[conic-gradient(#02958A,#FACC15,#FF5400,#02958A)] p-1.5">
                            <div className="bg-background h-full w-full rounded-full"></div>
                          </div>

                          {/* Avatar inside (static) */}
                          <Avatar className="absolute top-1/2 left-1/2 size-10.5 -translate-x-1/2 -translate-y-1/2 rounded-full">
                            <AvatarImage
                              src={
                                buildImagePath(seller.user.avatar) ||
                                'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop&crop=face'
                              }
                              alt={seller.user.name}
                            />
                            <AvatarFallback className="to-primary from-secondary bg-linear-to-r text-lg font-bold text-white">
                              {seller.user.name?.charAt?.(0).toUpperCase()}
                            </AvatarFallback>
                          </Avatar>
                        </div>
                      ) : (
                        <Avatar className="h-12 w-12 border-2 border-white shadow-sm">
                          <AvatarImage src={buildImagePath(seller.user.avatar) || `/placeholder.svg?height=50&width=50&query=person`} />
                          <AvatarFallback className="text-white">{seller?.user?.name?.charAt(0).toUpperCase()}</AvatarFallback>
                        </Avatar>
                      )}
                    </motion.div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5">
                          <motion.span
                            className="text-[15px] font-semibold text-gray-900"
                            initial={{ opacity: 0, x: -10 }}
                            animate={isInView ? { opacity: 1, x: 0 } : { opacity: 0, x: -10 }}
                            transition={{ duration: 0.3, delay: 0.6 + index * 0.1 }}
                          >
                            {seller.user.name}
                          </motion.span>
                          {seller.verified && !seller.hasProBadge && (
                            <motion.div
                              initial={{ opacity: 0, scale: 0 }}
                              animate={isInView ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0 }}
                              transition={{ duration: 0.3, delay: 0.7 + index * 0.1, type: 'spring' }}
                            >
                              <VerifiedBadge />
                            </motion.div>
                          )}

                          {seller.hasProBadge && (
                            <motion.div
                              initial={{ opacity: 0, scale: 0 }}
                              animate={isInView ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0 }}
                              transition={{ duration: 0.3, delay: 0.7 + index * 0.1, type: 'spring' }}
                            >
                              <ProButton />
                            </motion.div>
                          )}
                        </div>
                      </div>

                      <motion.div
                        className="mt-0.5 flex items-center gap-1.5 truncate text-[13px] text-gray-500"
                        initial={{ opacity: 0 }}
                        animate={isInView ? { opacity: 1 } : { opacity: 0 }}
                        transition={{ duration: 0.3, delay: 0.9 + index * 0.1 }}
                      >
                        <span title={seller.title} className="truncate">
                          {seller.title || ''}
                        </span>
                      </motion.div>
                    </div>
                  </motion.div>

                  {/* Location, Rate, Experience */}
                  <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-gray-500">
                    {location && (
                      <div className="flex items-center gap-1">
                        <MapPin className="text-primary/90 size-4" />
                        <span className="font-medium">{location}</span>
                      </div>
                    )}
                    <div className="flex items-center gap-1">
                      <Briefcase className="text-primary/90 size-4" />
                      <span className="font-medium">{seller?.contract_count || 0}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Wallet className="text-primary/90 size-3.75" />
                      <span className="font-medium">
                        NPR {formatPrice(seller?.totalEarned)} {seller?.totalEarned >= 1000 ? '+' : ''} Earned
                      </span>
                    </div>
                  </div>

                  <div className="mt-2 flex flex-wrap items-center gap-1.5">
                    {sortedCategories.slice(0, categoryBadges).map((category: any, catIndex: number) => (
                      <motion.div
                        key={category.id}
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={isInView ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.8 }}
                        transition={{ duration: 0.2, delay: 1.1 + index * 0.1 + catIndex * 0.05 }}
                        whileHover={{ scale: 1.05 }}
                        className="rounded-sm bg-[#F7F7F7] px-2.5 py-0.5"
                      >
                        <p className="text-primary text-[11px] font-semibold">{category.name}</p>
                      </motion.div>
                    ))}

                    {sortedCategories.length > categoryBadges && (
                      <motion.div
                        key="more-categories"
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={isInView ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.8 }}
                        transition={{ duration: 0.2, delay: 1.1 + index * 0.1 + 2 * 0.05 }}
                        whileHover={{ scale: 1.05 }}
                        className="rounded-sm bg-[#F7F7F7] px-2.5 py-0.5"
                      >
                        <p className="text-primary text-[11px] font-semibold"> +{sortedCategories.length - categoryBadges}</p>
                      </motion.div>
                    )}
                  </div>

                  {/* Bio */}
                  {(() => {
                    const description: string = seller?.description || ''
                    const isLong = description.length > 100
                    const displayed = isLong ? `${description.slice(0, 100)}… ` : `${description} `

                    return (
                      <div className="mt-3 w-full text-[13px] leading-relaxed text-gray-600">
                        <span className="line-clamp-2">{displayed}</span>
                        {isLong && (
                          <Link
                            href="/auth/login"
                            type="button"
                            className="inline-block font-medium text-emerald-700 hover:underline"
                            onClick={() => setExpandedBioById(prev => ({ ...prev, [seller.id]: !prev[seller.id] }))}
                            aria-controls={`seller-bio-${seller.id}`}
                          >
                            Read More
                          </Link>
                        )}
                      </div>
                    )
                  })()}
                </Card>
              </motion.div>
            )
          })}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
            transition={{ duration: 0.4, delay: 1.2 }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="flex justify-center md:col-span-2"
          >
            <Link href={'/seller/profile'}>
              <Button className="mt-4 block md:mt-0 lg:hidden">Browse More Talents</Button>
            </Link>
          </motion.div>
        </motion.div>
      )}
    </motion.div>
  )
}
