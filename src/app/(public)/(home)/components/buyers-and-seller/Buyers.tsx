'use client'
import JobCard from '@/components/shared/JobCard'
import JobPostDetails from '@/components/shared/JobPostDetails'
import { Button } from '@/components/ui/button'
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { formatCurrency, formatDate, formatRangeCurrency, getDateDifference } from '@/lib/utils'
import { motion, useInView, Variants } from 'framer-motion'
import { ArrowLeft, SquareArrowOutUpRight } from 'lucide-react'
import Link from 'next/link'
import { useRef } from 'react'

// Mock data for projects
const mockProjectData = {
  docs: [
    {
      id: '1',
      title: 'Modern Website Design & Development',
      description:
        'Looking for a skilled web developer to create a modern, responsive website for my business. Need clean design and fast loading times.',
      paymentType: 'fixed',
      fixedAmount: '1500',
      city: 'Kathmandu',
      country: 'Nepal',
      createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
      category: { name: 'Web Development' },
      subCategories: [
        { name: 'Frontend', id: '1' },
        { name: 'UI/UX', id: '2' }
      ],
      expertise: 'Intermediate',
      buyer: {
        paymentVerified: true,
        createdAt: new Date(Date.now() - 365 * 24 * 60 * 60 * 1000).toISOString(),
        ongoingProjectsCount: 3,
        user: {
          rating: 4.8,
          reviewsRecieved: 25
        }
      }
    },
    {
      id: '2',
      title: 'Professional Photography for Wedding',
      description:
        'Need an experienced photographer for a wedding ceremony. Must have portfolio of wedding photography and professional equipment.',
      paymentType: 'hourly',
      minAmount: '5000',
      maxAmount: '10000',
      city: 'Pokhara',
      country: 'Nepal',
      createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
      category: { name: 'Photography' },
      subCategories: [
        { name: 'Wedding Photography', id: '3' },
        { name: 'Event Photography', id: '4' }
      ],
      expertise: 'Expert',
      buyer: {
        paymentVerified: true,
        createdAt: new Date(Date.now() - 180 * 24 * 60 * 60 * 1000).toISOString(),
        ongoingProjectsCount: 1,
        user: {
          rating: 4.9,
          reviewsRecieved: 12
        }
      }
    },
    {
      id: '3',
      title: 'Social Media Marketing Campaign',
      description:
        'Looking for a digital marketing expert to create and manage social media campaigns for my startup. Need someone with proven results.',
      paymentType: 'fixed',
      fixedAmount: '18000',
      city: 'Lalitpur',
      country: 'Nepal',
      createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
      category: { name: 'Digital Marketing' },
      subCategories: [
        { name: 'Social Media', id: '5' },
        { name: 'Content Marketing', id: '6' }
      ],
      expertise: 'Intermediate',
      buyer: {
        paymentVerified: false,
        createdAt: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString(),
        ongoingProjectsCount: 2,
        user: {
          rating: 4.5,
          reviewsRecieved: 8
        }
      }
    },
    {
      id: '4',
      title: 'Mobile App UI/UX Design',
      description:
        'Need a talented UI/UX designer to create modern and intuitive mobile app designs. Must have experience with mobile design patterns.',
      paymentType: 'hourly',
      minAmount: '30000',
      maxAmount: '60000',
      city: 'Bhaktapur',
      country: 'Nepal',
      createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
      category: { name: 'Design' },
      subCategories: [
        { name: 'UI Design', id: '7' },
        { name: 'UX Design', id: '8' }
      ],
      expertise: 'Expert',
      buyer: {
        paymentVerified: true,
        createdAt: new Date(Date.now() - 200 * 24 * 60 * 60 * 1000).toISOString(),
        ongoingProjectsCount: 4,
        user: {
          rating: 4.7,
          reviewsRecieved: 18
        }
      }
    }
  ]
}

export default function Buyers({ projectData }: any) {
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true, margin: '-100px' })

  if (!projectData?.docs?.length) {
    return <></>
  }

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15,
        delayChildren: 0.2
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
    <motion.div className="py-7 md:py-12 lg:py-16" ref={ref} initial="hidden" animate={isInView ? 'visible' : 'hidden'}>
      <motion.div
        className="mb-6 text-center md:mb-8 lg:mb-12"
        initial={{ opacity: 0, y: -30 }}
        animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: -30 }}
        transition={{ duration: 0.6 }}
      >
        <motion.h1
          className="mb-3 text-2xl font-bold md:text-3xl lg:text-4xl"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={isInView ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.9 }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          Find Your Job Very Easily
        </motion.h1>
        <motion.p
          className="text-gray-600"
          initial={{ opacity: 0 }}
          animate={isInView ? { opacity: 1 } : { opacity: 0 }}
          transition={{ duration: 0.4, delay: 0.4 }}
        >
          Bidding for your suitable project and then finishing your project with quality
        </motion.p>
      </motion.div>

      <motion.div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-6" variants={containerVariants}>
        {projectData?.docs.map((item: any, index: number) => {
          const categoriesAndSubCategories: string[] = []
          if (item?.category?.name) {
            categoriesAndSubCategories.push(item.category.name)
          }

          if (item?.subCategories?.length > 0) {
            categoriesAndSubCategories.push(...item.subCategories.map((subCategory: { name: string; id: string }) => subCategory.name))
          }

          return (
            <motion.div
              key={item.id}
              className="h-full"
              variants={itemVariants as Variants}
              whileHover={{
                scale: 1.02,
                transition: { duration: 0.2 }
              }}
            >
              <Sheet>
                <SheetTrigger className="h-full w-full text-left">
                  <motion.div
                    whileHover={{
                      y: -5,
                      boxShadow: '0 10px 25px rgba(0,0,0,0.1)'
                    }}
                    transition={{ duration: 0.2 }}
                    className="h-full"
                  >
                    <JobCard
                      title={item?.title || 'No Title'}
                      paymentVerified={item?.buyer?.paymentVerified ?? false}
                      location={item?.city ? `${item.city}, ${item.country}` : item?.country || ''}
                      rating={4}
                      budget={
                        item.paymentType === 'hourly'
                          ? `Price Range : ${formatCurrency(item?.minAmount)} - ${formatCurrency(item?.maxAmount)}`
                          : `Fixed Price : ${formatCurrency(item?.fixedAmount)}`
                      }
                      details={item?.description || ''}
                      category={categoriesAndSubCategories}
                      createdAt={item.postedAt}
                    />
                  </motion.div>
                </SheetTrigger>
                <SheetContent side={'right'} className="mt-10 w-full">
                  <SheetHeader className="p-0">
                    <SheetTitle>
                      <motion.div
                        className="mt-5 flex items-center justify-between"
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.3 }}
                      >
                        <SheetClose asChild className="cursor-pointer">
                          <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
                            <ArrowLeft className="" />
                          </motion.div>
                        </SheetClose>

                        <Link href={`find-work/job-details/${item.id}`}>
                          <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
                            <SquareArrowOutUpRight />
                          </motion.div>
                        </Link>
                      </motion.div>
                    </SheetTitle>
                    <SheetDescription />
                  </SheetHeader>
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: 0.1 }}
                    className="mt-3"
                  >
                    <JobPostDetails
                      id={item.id}
                      buyerId={item?.buyer?.id}
                      title={item.title || ''}
                      location={item?.city ? `${item.city}, ${item.country}` : item?.country || ''}
                      postedTime={`${getDateDifference(new Date(item.createdAt), new Date())} ago`}
                      brief={item?.description || ''}
                      estimatedPrice={
                        item.paymentType === 'hourly'
                          ? formatRangeCurrency(item?.minAmount, item?.maxAmount)
                          : formatCurrency(item?.fixedAmount)
                      }
                      expertise={item?.expertise}
                      categoriesAndSubCategories={categoriesAndSubCategories || []}
                      clientDetails={{
                        paymentVerified: item?.buyer?.paymentVerified ?? false,
                        rating: item?.buyer?.user?.rating_buyer || 0,
                        city: item?.city || '',
                        country: item?.country || '',
                        memberSince: item?.buyer?.createdAt ? formatDate(String(item?.buyer?.createdAt)) : '',
                        reviews: item?.buyer?.user?.reviewsRecieved || 0,
                        openJobs: Number(item?.buyer?.ongoingProjectsCount) || 0
                      }}
                    />
                  </motion.div>
                </SheetContent>
              </Sheet>
            </motion.div>
          )
        })}
      </motion.div>

      <motion.div
        className="mt-6 text-center"
        initial={{ opacity: 0, y: 30 }}
        animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
        transition={{ duration: 0.6, delay: 0.8 }}
      >
        <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
          <Link href={'seller/find-work'}>
            <Button variant="outline" className="border-primary rounded-lg">
              Show More
            </Button>
          </Link>
        </motion.div>
      </motion.div>
    </motion.div>
  )
}
