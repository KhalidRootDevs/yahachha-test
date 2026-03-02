'use client'
import { getSubscriptionAccess } from '@/app/subscriptionAccess'
import LogoLoader from '@/components/custom/loader'
import Modal from '@/components/custom/modal'
import DownloadButton from '@/components/shared/DownloadButton'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Skeleton } from '@/components/ui/skeleton'
import { useAuth } from '@/hooks/use-auth'
import { youtubeIdGet } from '@/lib/utils'
import { useDeletePortfolioMutation, useGetPortfoliosQuery, useGetSinglePortfoliosQuery } from '@/store/features/portfolio/portfolioApi'
import { buildImagePath } from '@/utils/buildImagePath'
import { Plus } from 'lucide-react'
import Link from 'next/link'
import { useState } from 'react'
import toast from 'react-hot-toast'
import { PortfolioCard } from './project-card'

interface userInformationProps {
  name: string
  avatar: string
}

export default function PortfolioSection({
  userId,
  isEdit,
  userInformation
}: {
  userId?: string
  isEdit?: boolean
  userInformation: userInformationProps
}) {
  const [isOpen, setIsOpen] = useState<boolean>(false)
  const [id, setId] = useState<string>('')
  const { user } = useAuth()
  const [deleteProject, { isLoading }] = useDeletePortfolioMutation()
  const handleOpen = (id: string) => {
    setId(id)
    setIsOpen(true)
  }
  const handleClose = () => setIsOpen(false)
  // Portfolio items data with the actual image URLs from the screenshot
  const [isLoadingDownload, setIsLoadingDownload] = useState(false)

  const { data: projectData, isLoading: projectDataLoading } = useGetPortfoliosQuery(
    { where: JSON.stringify({ sellerId: userId || user?.id }) },
    { skip: !user?.id }
  )

  const { data: singleProjectData, isLoading: singleDataLoading } = useGetSinglePortfoliosQuery(id, { skip: !id, refetchOnFocus: true })
  const subscriptionCheck = getSubscriptionAccess()
  const handleDelete = async (id: string) => {
    try {
      await deleteProject(id).unwrap()
      toast.success('Project deleted successfully!')
    } catch (error) {
      console.error('Error deleting project:', error)
    }
  }

  const activePortfolio = projectData?.filter((item: any) => item.visible === true)

  return (
    <div className="">
      {(projectDataLoading || (projectData && projectData.length > 0)) && (
        <div className="mb-3 flex items-center justify-end">
          {projectDataLoading ? (
            <Skeleton className="h-9 w-9 rounded-full" />
          ) : (
            isEdit &&
            subscriptionCheck?.usageLimits?.portfolioProjects !== undefined &&
            activePortfolio?.length < subscriptionCheck.usageLimits.portfolioProjects && (
              <Link href={'/seller/profile/create-project'} className="flex items-center gap-2">
                <button className="rounded-full bg-white p-2 text-teal-500 shadow-sm transition-colors hover:bg-teal-50">
                  <Plus className="h-5 w-5" />
                </button>
              </Link>
            )
          )}
        </div>
      )}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {projectDataLoading ? (
          Array.from({ length: 6 }).map((_, idx) => (
            <div key={idx} className="rounded-lg bg-white p-4 shadow-sm">
              <Skeleton className="h-40 w-full rounded-md" />
              <div className="mt-4 space-y-2">
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
                <Skeleton className="h-8 w-full" />
              </div>
            </div>
          ))
        ) : projectData && projectData?.length > 0 ? (
          projectData?.map((item: any, index: number) => (
            <PortfolioCard
              subscriptionCheck={subscriptionCheck}
              index={index}
              key={item.id}
              projectCount={activePortfolio?.length}
              item={item}
              isEdit={isEdit}
              handleOpen={handleOpen}
              handleDelete={handleDelete}
              isLoading={isLoading}
            />
          ))
        ) : (
          <div className="col-span-full flex w-full flex-col items-center justify-center rounded-lg bg-white py-12 text-center text-gray-500 shadow-sm">
            {isEdit &&
              subscriptionCheck?.usageLimits?.portfolioProjects !== undefined &&
              projectData?.length < subscriptionCheck.usageLimits.portfolioProjects && (
                <Link href={'/seller/profile/create-project'} className="flex items-center gap-2">
                  <button className="rounded-full bg-white p-2 text-teal-500 shadow-sm transition-colors hover:bg-teal-50">
                    <Plus className="h-5 w-5" />
                  </button>
                </Link>
              )}
            <p className="mt-4 text-lg font-semibold">{!isEdit ? 'No Project Found' : 'Add Your Project'}</p>
          </div>
        )}
      </div>

      {/* modal section  */}
      <Modal isOpen={isOpen} header="" onClose={handleClose} contentClass="md:max-w-5xl max-h-[90vh] overflow-y-auto">
        {singleDataLoading ? (
          <LogoLoader className="min-h-full" />
        ) : (
          <div className="space-y-8 md:p-2">
            {/* Header with user info */}
            <div className="mb-4 flex flex-row flex-wrap items-center gap-4">
              <Avatar className="border-border h-16 w-16 border">
                <AvatarImage
                  src={userInformation?.avatar ? buildImagePath(userInformation.avatar) : ''}
                  alt={user?.user?.name ? user.user.name : ''}
                />
                <AvatarFallback className="bg-primary/10 text-primary text-lg">
                  {userInformation?.name ? userInformation.name?.charAt?.(0).toUpperCase() : ''}
                </AvatarFallback>
              </Avatar>
              <div>
                <h2 className="text-2xl font-bold text-gray-900">
                  {singleProjectData?.title ? singleProjectData.title : 'Untitled Project'}
                </h2>
                <p className="text-sm font-medium text-gray-600">{userInformation?.name ? userInformation.name : 'Unknown User'}</p>
                {singleProjectData?.createdAt && (
                  <p className="mt-1 text-xs text-gray-500">
                    Published on{' '}
                    {new Date(singleProjectData.createdAt).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}
                  </p>
                )}
              </div>
            </div>

            {/* Cover Image with subtle shadow */}
            {singleProjectData?.cover && (
              <div className="relative w-full overflow-hidden rounded-xl shadow-lg">
                <div className="absolute inset-0 bg-linear-to-b from-black/10 to-transparent"></div>
                <img
                  src={buildImagePath(singleProjectData.cover) || '/placeholder.svg'}
                  alt="Project cover"
                  className="mx-auto h-auto w-full rounded-xl object-cover transition-transform duration-700 hover:scale-105 lg:h-100"
                />
              </div>
            )}

            {/* Main content container with better spacing */}
            <div className="space-y-8">
              {/* Description section */}
              {singleProjectData?.description && (
                <section className="space-y-3">
                  <h3 className="text-xl font-semibold text-gray-900">About This Project</h3>
                  <div className="prose max-w-none text-gray-700">
                    {singleProjectData.description.split('\n').map((paragraph: string, i: number) => (
                      <p key={i} className="mb-3">
                        {paragraph}
                      </p>
                    ))}
                  </div>
                </section>
              )}

              {singleProjectData?.text && singleProjectData.text.heading && singleProjectData.text.content && (
                <section className="space-y-3">
                  <h3 className="text-[20px] font-bold text-gray-900 md:text-[22px] lg:text-[24px] xl:text-[26px]">
                    {singleProjectData.text.heading}
                  </h3>
                  <div className="prose max-w-none text-gray-700">
                    {singleProjectData.text.format === 'plain' ? (
                      <p>{singleProjectData.text.content}</p>
                    ) : (
                      <div className="html-view" dangerouslySetInnerHTML={{ __html: singleProjectData.text.content || '' }} />
                    )}
                  </div>
                </section>
              )}

              {/* Gallery section */}
              {singleProjectData?.images && Array.isArray(singleProjectData.images) && singleProjectData.images.length > 0 && (
                <section className="space-y-3">
                  <h3 className="text-xl font-semibold text-gray-900">Gallery</h3>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {singleProjectData.images.map(
                      (image: string, idx: number) =>
                        image && (
                          <div key={idx} className="group relative overflow-hidden rounded-lg shadow-sm transition-all hover:shadow-md">
                            <img
                              src={buildImagePath(image) || '/placeholder.svg'}
                              alt={`Project image ${idx + 1}`}
                              className="h-64 w-full object-cover transition-transform duration-300 group-hover:scale-105"
                            />
                          </div>
                        )
                    )}
                  </div>
                </section>
              )}

              {/* Video section */}
              {singleProjectData?.video &&
                (singleProjectData.video.includes('youtu') ? (
                  <section className="space-y-3">
                    <h3 className="text-xl font-semibold text-gray-900">Video Preview </h3>
                    <div className="relative w-full overflow-hidden rounded-xl pt-[56.25%] shadow-sm">
                      <iframe
                        className="absolute top-0 left-0 h-full w-full"
                        src={youtubeIdGet(singleProjectData.video)}
                        title="Project video"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      />
                    </div>
                  </section>
                ) : (
                  <div>
                    <h3 className="text-xl font-semibold text-gray-900">Video Preview test</h3>
                    <div className="relative w-full overflow-hidden rounded-xl pt-[56.25%] shadow-sm">
                      <video controls className="absolute top-0 left-0 h-full w-full rounded-lg object-contain">
                        <source src={buildImagePath(singleProjectData.video)} />
                        Your browser does not support the video tag.
                      </video>
                    </div>
                  </div>
                ))}

              {/* Resources section combining links and files */}
              {(singleProjectData?.link || singleProjectData?.file) && (
                <section className="space-y-3">
                  <h3 className="text-xl font-semibold text-gray-900">Resources</h3>
                  <div className="space-y-2">
                    {singleProjectData?.link && (
                      <div className="flex items-center gap-3">
                        <svg className="h-5 w-5 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1"
                          />
                        </svg>
                        <a
                          href={
                            singleProjectData.link.startsWith('http://') || singleProjectData.link.startsWith('https://')
                              ? singleProjectData.link
                              : `https://${singleProjectData.link}`
                          }
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:text-blue-800 hover:underline"
                        >
                          {singleProjectData.link
                            ? new URL(
                                singleProjectData.link.startsWith('http://') || singleProjectData.link.startsWith('https://')
                                  ? singleProjectData.link
                                  : `https://${singleProjectData.link}`
                              ).hostname
                            : 'Project Link'}
                        </a>
                      </div>
                    )}
                    {singleProjectData?.file && (
                      <div className="flex items-center gap-3">
                        <svg className="h-5 w-5 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z"
                          />
                        </svg>
                        <DownloadButton
                          onLoadingChange={setIsLoadingDownload}
                          url={singleProjectData.file}
                          name={singleProjectData?.text?.heading || 'Project File'}
                          className={`text-blue-600 hover:text-blue-800 hover:underline ${
                            isLoadingDownload ? 'cursor-not-allowed opacity-70' : ''
                          }`}
                        >
                          Download Attached File
                        </DownloadButton>
                      </div>
                    )}
                  </div>
                </section>
              )}

              {/* Categories section */}
              {singleProjectData?.categories && Array.isArray(singleProjectData.categories) && singleProjectData.categories.length > 0 && (
                <section className="space-y-3">
                  <h3 className="text-xl font-semibold text-gray-900">Categories</h3>
                  <div className="flex flex-wrap gap-2">
                    {singleProjectData.categories.map(
                      (cat: string | { name?: string }, index: number) =>
                        cat && (
                          <div key={index} className="rounded-2xl bg-white px-3 py-1 shadow-lg">
                            <span className="text-primary text-sm font-medium">
                              {typeof cat === 'string' ? cat : cat?.name ? cat.name : 'Unknown Category'}
                            </span>
                          </div>
                        )
                    )}
                  </div>
                </section>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
