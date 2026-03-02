'use client'

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import { youtubeIdGet } from '@/lib/utils'
import { buildImagePath } from '@/utils/buildImagePath'
import { FileText, LinkIcon } from 'lucide-react'
import { useEffect, useState } from 'react'

interface ProjectViewModalProps {
  isOpen: boolean
  onClose: () => void
  singleProjectData: any
  user: any
  mediaData: any
}

const getInitials = (name: string) => {
  return name
    .split(' ')
    .map(word => word?.charAt?.(0))
    .join('')
    .toUpperCase()
    .slice(0, 2)
}

export default function ProjectViewModal({ isOpen, onClose, singleProjectData, user, mediaData }: ProjectViewModalProps) {
  const [videoURL, setVideoURL] = useState<string | null>(null)
  const images = mediaData?.projectContents?.filter((item: any) => item.type === 'image')
  const videoFile = mediaData?.projectContents?.find((item: any) => item.type === 'video')
  useEffect(() => {
    if (videoFile?.content && videoFile?.content?.type?.startsWith('video/')) {
      const url = URL.createObjectURL(videoFile.content)
      setVideoURL(url)
    } else {
      setVideoURL(buildImagePath(videoFile?.content))
    }
  }, [videoFile])

  return (
    <Dialog open={isOpen} onOpenChange={open => !open && onClose()}>
      <DialogContent className="hide-scrollbar max-h-[90vh] overflow-y-scroll md:max-w-5xl">
        {user && (
          <div className="mb-4 flex flex-row flex-wrap items-center gap-4">
            <Avatar className="border-border h-16 w-16 border">
              <AvatarImage src={buildImagePath(user?.user.avatar || '')} alt={user.user.name || 'Avatar'} />
              <AvatarFallback className="bg-primary/10 text-primary text-lg">
                {user?.user?.name ? user?.user.name?.charAt?.(0).toUpperCase() : ''}
              </AvatarFallback>
            </Avatar>
            <div>
              <h2 className="text-2xl font-bold text-gray-900">{singleProjectData?.title}</h2>
              <p className="text-sm font-medium text-gray-600">{user?.user?.name}</p>
            </div>
          </div>
        )}
        <div className="flex flex-col">
          {/* Cover Image */}

          {mediaData?.coverPhotoUrl && (
            <div className="relative h-64 w-full overflow-hidden rounded-lg">
              <img
                src={buildImagePath(buildImagePath(mediaData?.coverPhotoUrl) || buildImagePath(mediaData?.imageUrl))}
                alt="Project Cover"
                className="h-full w-full object-cover"
              />
            </div>
          )}
          {mediaData?.imageUrl && (
            <div className="relative h-64 w-full overflow-hidden rounded-lg">
              <img src={mediaData?.imageUrl} alt="Project Cover" className="h-full w-full object-cover" />
            </div>
          )}
          <div className="p-6">
            {/* Project Title and Description */}
            <div className="mb-6">
              <p className="text-gray-600">{singleProjectData.description}</p>
            </div>

            {/* Dynamic Media Content */}
            <div>
              <h3 className="mb-2 text-lg font-semibold">Image</h3>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {images.map((img: any, index: number) => {
                  const src = img.preview?.startsWith('blob:') ? img.preview : buildImagePath(img.preview) || '/placeholder.svg'

                  return <img key={index} src={src} alt="Project Image" className="max-h-96 w-full rounded-lg object-contain" />
                })}
              </div>
            </div>
            {mediaData?.projectContents?.length > 0 && (
              <div className="space-y-6">
                {mediaData.projectContents.map((item: any) => {
                  switch (item.type) {
                    case 'text':
                      return (
                        <div key={item.id}>
                          <h3 className="my-3 text-lg font-semibold">Text Content</h3>
                          <div className="rounded-lg bg-gray-50 p-4">
                            {item.content.heading && (
                              <h4 className="my-3 text-[20px] font-bold md:text-[22px] lg:text-[24px] xl:text-[26px]">
                                {item.content.heading}
                              </h4>
                            )}
                            {item.content.format === 'markdown' ? (
                              <div className="html-view" dangerouslySetInnerHTML={{ __html: item.content.content }} />
                            ) : (
                              <p className="text-gray-700">{item.content.plainTextContent || item.content.content}</p>
                            )}
                          </div>
                        </div>
                      )
                    case 'video':
                      return (
                        <div key={item.id}>
                          <h3 className="my-3 text-lg font-semibold">Video</h3>
                          {typeof item?.content === 'string' && item.content.includes('youtu') ? (
                            <div className="aspect-video overflow-hidden rounded-lg">
                              <iframe
                                src={youtubeIdGet(item.content)}
                                title="YouTube video"
                                className="h-full w-full"
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                allowFullScreen
                              />
                            </div>
                          ) : (
                            <video controls className="h-full w-full rounded-lg">
                              <source src={videoURL || ''} />
                              Your browser does not support the video tag.
                            </video>
                          )}
                        </div>
                      )
                    case 'link':
                      return (
                        <div key={item.id}>
                          <h3 className="my-3 text-lg font-semibold">Link</h3>
                          <a
                            href={item.content}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-2 rounded-lg bg-gray-50 p-4 text-teal-600 hover:bg-gray-100"
                          >
                            <LinkIcon className="h-4 w-4" />
                            {item.content}
                          </a>
                        </div>
                      )
                    case 'file':
                      return (
                        <div key={item.id}>
                          <h3 className="my-3 text-lg font-semibold">Attached File</h3>
                          <div className="flex items-center gap-2 rounded-lg bg-gray-50 p-4">
                            <FileText className="h-5 w-5 text-teal-600" />
                            <span className="text-gray-700">{item.content.name || 'File uploaded'}</span>
                          </div>
                        </div>
                      )
                    default:
                      return null
                  }
                })}
              </div>
            )}

            {/* Categories/Skills */}
            {singleProjectData.categories && singleProjectData.categories.length > 0 && (
              <div className="my-6">
                <h3 className="my-3 text-lg font-semibold">Skills & Deliverables</h3>
                <div className="flex flex-wrap gap-2">
                  {singleProjectData.categories.map((category: any, index: number) => (
                    <span key={index} className="rounded-full bg-teal-50 px-3 py-1 text-sm text-teal-700">
                      {typeof category === 'string' ? category : category.label}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
