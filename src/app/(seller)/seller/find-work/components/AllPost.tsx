'use client'

import PaginationControl from '@/components/custom/Pagination'
import ProjectCardLoading from '@/components/loading-skeleton/ProjectCardLoading'
import JobCard from '@/components/shared/JobCard'
import JobPostDetails from '@/components/shared/JobPostDetails'
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { useAppSelector } from '@/hooks/use-store'

import { formatCurrency, formatDate, formatRangeCurrency, getDateDifference } from '@/lib/utils'
import { useGetInitialProjectQuery, useGetProjectsQuery } from '@/store/features/project/projectApi'
import socket from '@/utils/socket-info/socket'
import { ArrowLeft, SquareArrowOutUpRight } from 'lucide-react'
import moment from 'moment'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { useEffect, useState } from 'react'

// Define the pagination response type
interface PaginationResponse<T> {
  docs: T[]
  totalDocs: number
  limit: number
  page: number
  totalPages: number
  hasNextPage: boolean
  nextPage: number | null
  hasPrevPage: boolean
  prevPage: number | null
}

export default function AllPost({ currentQuery, activeTab, userLatLong }: any) {
  const searchParams = useSearchParams()
  const params = new URLSearchParams()
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 10 // You can adjust this based on your API's default limit
  const { user } = useAppSelector(state => state.auth)
  const city = searchParams.get('city') || ''
  const country = searchParams.get('country') || ''
  const filter = searchParams.get('filter') || '' // y = filter search opten

  useEffect(() => {
    setCurrentPage(1)
  }, [userLatLong, activeTab, currentQuery])

  const {
    data: projectData,
    isLoading: projectDataLoading,
    isFetching: ProjectDataFatchin
  } = useGetInitialProjectQuery({
    tab: activeTab,
    ...(userLatLong ? { lat: userLatLong?.latitude, lng: userLatLong?.longitude } : {}),
    page: currentPage,
    limit: itemsPerPage
  })
  // all project
  const { data: filterProjectDataInfo, isLoading: allProjectDataLoading } = useGetProjectsQuery({
    where: JSON.stringify({ ...currentQuery.where, status: 'published' }),
    sortBy: searchParams.get('sortBy') || 'boostAmount:desc',
    page: currentPage,
    limit: itemsPerPage
  })
  // Inside your component rendering a grid/list
  // Cast the data to our pagination response type
  const paginatedData = (
    projectData?.docs?.length > 0 ? (filter == 'n' || filter == '' ? projectData : filterProjectDataInfo) : filterProjectDataInfo
  ) as PaginationResponse<any> | undefined
  // Get the projects from the docs array
  const projects = projectData?.docs || []
  const allProjects = filterProjectDataInfo?.docs || []

  // Get pagination metadata

  const totalPages = paginatedData?.totalPages || 1
  const hasNextPage = paginatedData?.hasNextPage || false
  const hasPrevPage = paginatedData?.hasPrevPage || false

  const handlePageChange = (page: number) => {
    setCurrentPage(page)
    // Optionally scroll to top when changing pages
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
  const handleClick = (id: string) => {
    socket.emit('boost_analytics', {
      target: 'project',
      action: 'click',
      id: id,
      date: moment().format('YYYY-MM-DDTHH:mm:ss.SSS') + 'Z'
    })
  }
  return (
    <div>
      {projectDataLoading || allProjectDataLoading || ProjectDataFatchin ? (
        <ProjectCardLoading />
      ) : (
        // <div className="hide-scrollbar max-h-[50vh] overflow-hidden overflow-y-auto">
        <div className="">
          {(projects?.length > 0 && filter == 'n') || filter == '' ? (
            // first time all interest best data shwo
            projects?.map((item: any, index: number) => {
              const categoriesAndSubCategories = []
              if (item?.category?.name) {
                categoriesAndSubCategories?.push(item.category.name)
              }

              if (item?.subCategories?.length > 0) {
                categoriesAndSubCategories.push(
                  ...item.subCategories.map((subCategoray: { name: string; id: string }) => subCategoray.name)
                )
              }

              const isApplicant = item?.connections?.find((connections: { sellerId: string }) => connections.sellerId === user?.id)
              return (
                <div key={item.id} className="my-2">
                  <Sheet>
                    <SheetTrigger onClick={() => handleClick(item.id)} className="h-full w-full text-left">
                      <JobCard
                        title={item?.title || 'No Title'}
                        paymentVerified={item?.buyer?.paymentVerified ?? false}
                        location={[item?.city, item?.country].filter(i => !!i).join(', ')}
                        rating={item?.buyer?.user?.rating_buyer || 0}
                        budget={
                          item.paymentType === 'hourly'
                            ? `Price Range : ${formatCurrency(item?.minAmount)} - ${formatCurrency(item?.maxAmount)}`
                            : `Fixed Price : ${formatCurrency(item?.fixedAmount)}`
                        }
                        isApplicant={isApplicant}
                        details={item?.description || ''}
                        category={categoriesAndSubCategories}
                        createdAt={item.postedAt}
                        page={currentPage}
                        index={index}
                        id={item.id}
                        boosted={item.boosted}
                      />
                    </SheetTrigger>
                    <SheetContent side={'right'} className="w-full">
                      {/* Accessible Dialog Title */}
                      <SheetHeader className="p-0">
                        <SheetTitle>
                          <div className="mt-5 flex items-center justify-between">
                            <SheetClose asChild className="cursor-pointer">
                              <ArrowLeft className="" />
                            </SheetClose>
                            <Link href={`/seller/find-work/job-details/${item.id}`}>
                              <SquareArrowOutUpRight className="" />
                            </Link>
                          </div>
                        </SheetTitle>
                        <SheetDescription />
                      </SheetHeader>
                      <JobPostDetails
                        id={item.id}
                        buyerId={item?.buyer?.id}
                        isApplicant={isApplicant}
                        title={item.title || ''}
                        location={[item?.city, item?.country].filter(i => !!i).join(', ')}
                        postedTime={`${getDateDifference(new Date(item.postedAt || item.createdAt), new Date())} ago`}
                        brief={item?.description || ''}
                        proposalCount={item?.proposalCount}
                        invitationCount={item?._count?.invitation}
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
                          city: item?.buyer?.user?.address?.city || '',
                          country: item?.buyer?.user?.address?.country || '',
                          memberSince: item?.buyer?.createdAt ? formatDate(String(item?.buyer?.createdAt)) : '',
                          reviews: item?.reviews?.length || 0,
                          openJobs: Number(item?.buyer?.ongoingProjectsCount) || 0
                        }}
                      />
                    </SheetContent>
                  </Sheet>
                </div>
              )
            })
          ) : (
            <>
              {/* <div className="flex flex-col items-center justify-center gap-4 rounded-md border border-dashed bg-gray-50 p-2 text-center shadow-sm sm:p-6">
                <div>
                  <p className="text-lg font-semibold text-gray-600">
                    No job posts available in your current {getTitleContainsValue(currentQuery) ? 'Filter' : 'location'}
                  </p>
                  <p className="mt-1 text-sm text-gray-500">Here are some jobs you might be interested in.</p>
                </div>
              </div> */}
              {/* search for filter data shwo */}
              {allProjects?.length > 0 ? (
                allProjects?.map((item: any, index: number) => {
                  const categoriesAndSubCategories = []
                  if (item?.category?.name) {
                    categoriesAndSubCategories?.push(item.category.name)
                  }

                  if (item?.subCategories?.length > 0) {
                    categoriesAndSubCategories.push(
                      ...item.subCategories.map((subCategoray: { name: string; id: string }) => subCategoray.name)
                    )
                  }

                  const isApplicant = item?.connections?.find((connections: { sellerId: string }) => connections.sellerId === user?.id)

                  return (
                    <div key={item.id} className="my-2">
                      <Sheet>
                        <SheetTrigger onClick={() => handleClick(item.id)} className="h-full w-full text-left">
                          <JobCard
                            title={item?.title || 'No Title'}
                            paymentVerified={item?.buyer?.paymentVerified ?? false}
                            location={item?.city ? `${item.city}, ${item.country}` : item?.country || ''}
                            rating={item?.buyer?.user?.rating_buyer || 0}
                            budget={
                              item.paymentType === 'hourly'
                                ? `Price Range : ${formatCurrency(item?.minAmount)} - ${formatCurrency(item?.maxAmount)}`
                                : `Fixed Price : ${formatCurrency(item?.fixedAmount)}`
                            }
                            isApplicant={isApplicant}
                            details={item?.description || ''}
                            category={categoriesAndSubCategories}
                            createdAt={item.postedAt}
                            page={currentPage}
                            index={index}
                            id={item.id}
                            boosted={item.boosted}
                          />
                        </SheetTrigger>
                        <SheetContent side={'right'} className="w-full">
                          {/* Accessible Dialog Title */}
                          <SheetHeader className="p-0">
                            <SheetTitle>
                              <div className="mt-5 flex items-center justify-between">
                                <SheetClose asChild className="cursor-pointer">
                                  <ArrowLeft className="" />
                                </SheetClose>
                                <Link href={`/seller/find-work/job-details/${item.id}`}>
                                  <SquareArrowOutUpRight className="" />
                                </Link>
                              </div>
                            </SheetTitle>
                            <SheetDescription />
                          </SheetHeader>
                          <JobPostDetails
                            id={item.id}
                            buyerId={item?.buyer?.id}
                            isApplicant={isApplicant}
                            title={item.title || ''}
                            location={item?.city ? `${item.city}, ${item.country}` : item?.country || ''}
                            postedTime={`${getDateDifference(new Date(item.postedAt || item.createdAt), new Date())} ago`}
                            brief={item?.description || ''}
                            proposalCount={item?.proposalCount}
                            invitationCount={item?._count?.invitation}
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
                              reviews: item?.reviews?.length || 0,
                              openJobs: Number(item?.buyer?.ongoingProjectsCount) || 0
                            }}
                          />
                        </SheetContent>
                      </Sheet>
                    </div>
                  )
                })
              ) : (
                <div className="flex h-64 flex-col items-center justify-center gap-4 rounded-md border border-dashed bg-gray-50 p-6 text-center shadow-sm">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-10 w-10 text-gray-400"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9.75 9.75L14.25 14.25M14.25 9.75L9.75 14.25M3 12a9 9 0 1118 0 9 9 0 01-18 0z"
                    />
                  </svg>
                  <div>
                    <p className="text-lg font-semibold text-gray-600">No Job Posts Available</p>
                    <p className="mt-1 text-sm text-gray-500">Currently, there are no job posts to display.</p>
                  </div>
                </div>
              )}
            </>
          )}

          {/* Pagination component */}
          {paginatedData?.docs && paginatedData?.docs?.length > 0 && totalPages > 1 && (
            <PaginationControl
              currentPage={currentPage}
              totalPages={totalPages}
              hasNextPage={hasNextPage}
              hasPrevPage={hasPrevPage}
              onPageChange={handlePageChange}
            />
          )}
        </div>
      )}
    </div>
  )
}

type QueryObject = Record<string, any>

function getTitleContainsValue(query: QueryObject): string | null {
  if (!query?.where?.AND) return null

  for (const condition of query.where.AND) {
    if (condition?.OR) {
      for (const orCondition of condition.OR) {
        if (orCondition?.title?.contains) {
          return orCondition.title.contains
        }
      }
    }
  }

  return null
}
