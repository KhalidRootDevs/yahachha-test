'use client'

import type React from 'react'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { youtubeIdGet } from '@/lib/utils'
import { ExternalLink, FileText, ImageIcon, Link, Maximize2, Type, Video, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { buildImagePath } from '@/utils/buildImagePath'

export type ContentType = 'image' | 'video' | 'text' | 'link' | 'file' | 'audio'

interface ContentItem {
  id: string
  type: ContentType
  content: string | File | { heading: string; content: string; format: 'plain' | 'markdown'; plainTextContent?: string }
  preview?: string
}

interface ProjectContentItemProps {
  item: any
  onRemove: (file: any) => void
}

export default function ProjectContentItem({ item, onRemove }: ProjectContentItemProps) {
  const [isHovering, setIsHovering] = useState(false)
  const [previewOpen, setPreviewOpen] = useState(false)
  const [videoURL, setVideoURL] = useState<string | null>(null)
  useEffect(() => {
    if (item.content && item.content?.type?.startsWith('video/')) {
      const url = URL.createObjectURL(item.content)
      setVideoURL(url)
    }
  }, [item.content])
  // Get the appropriate icon and color for each content type
  const getTypeInfo = () => {
    switch (item.type) {
      case 'image':
        return {
          icon: <ImageIcon className="h-5 w-5" />,
          color: 'bg-emerald-50 text-emerald-600',
          label: 'Image'
        }
      case 'video':
        return {
          icon: <Video className="h-5 w-5" />,
          color: 'bg-rose-50 text-rose-600',
          label: 'Video'
        }
      case 'text':
        return {
          icon: <Type className="h-5 w-5" />,
          color: 'bg-violet-50 text-violet-600',
          label: 'Text'
        }
      case 'link':
        return {
          icon: <Link className="h-5 w-5" />,
          color: 'bg-sky-50 text-sky-600',
          label: 'Link'
        }
      case 'file':
        return {
          icon: <FileText className="h-5 w-5" />,
          color: 'bg-amber-50 text-amber-600',
          label: 'File'
        }
      case 'audio':
        return {
          icon: <FileText className="h-5 w-5" />,
          color: 'bg-blue-50 text-blue-600',
          label: 'Audio'
        }
    }
  }

  const typeInfo = getTypeInfo()

  const handlePreview = (e: React.MouseEvent) => {
    e.stopPropagation()
    setPreviewOpen(true)
  }

  const getContentPreview = () => {
    switch (item.type) {
      case 'image':
        if (item.preview) {
          return (
            <div className="relative h-24 w-full overflow-hidden rounded-md">
              <img
                src={item.preview || '/placeholder.svg'}
                alt="Image preview"
                className="h-full w-full cursor-pointer object-cover transition-transform duration-300 group-hover:scale-105"
                onClick={handlePreview}
              />
              <div className="absolute inset-0 bg-black/0 transition-colors group-hover:bg-black/10">
                {isHovering && (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <Button size="sm" variant="secondary" className="opacity-90" onClick={handlePreview}>
                      <Maximize2 className="mr-1 h-3.5 w-3.5" />
                      Preview
                    </Button>
                  </div>
                )}
              </div>
            </div>
          )
        }
        return <div className="text-sm font-medium">Image file</div>

      case 'video':
        return (
          <div className="relative h-24 w-full overflow-hidden rounded-md bg-black/5">
            {typeof item.content === 'string' ? (
              <>
                <div className="relative h-full w-full">
                  <iframe
                    className="h-full w-full"
                    src={youtubeIdGet(item.content)}
                    title="Video preview"
                    frameBorder="0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  ></iframe>
                  <div className="absolute inset-0 cursor-pointer" onClick={handlePreview}></div>
                </div>
                <div className="absolute inset-0 bg-linear-to-t from-black/20 to-transparent opacity-0 transition-opacity group-hover:opacity-100">
                  {isHovering && (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <Button size="sm" variant="secondary" className="opacity-90" onClick={handlePreview}>
                        <Maximize2 className="mr-1 h-3.5 w-3.5" />
                        Preview
                      </Button>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <video controls className="w-full rounded-lg">
                <source src={videoURL || ''} />
                Your browser does not support the video tag.
              </video>
            )}
          </div>
        )

      case 'text':
        if (typeof item.content === 'object' && !(item.content instanceof File)) {
          const textContent = item.content as {
            heading: string
            content: string
            format: 'plain' | 'markdown'
            plainTextContent?: string
          }

          const displayContent = textContent.plainTextContent || textContent.content

          return (
            <div className="flex flex-col">
              <div className="my-2 flex flex-col gap-1.5 rounded bg-gray-100 p-2">
                <h4 className="text-sm font-semibold wrap-break-word">{textContent.heading}</h4>
                <div className="line-clamp-3 rounded-md bg-gray-50 py-2 text-sm font-medium">
                  {textContent.format === 'markdown' ? (
                    <div className="prose max-w-none" dangerouslySetInnerHTML={{ __html: textContent.content }} />
                  ) : (
                    <p className="whitespace-pre-wrap">{displayContent} </p>
                  )}
                </div>
              </div>
              <span className="mt-1.5 text-xs text-gray-500">{displayContent.length} characters</span>
              {isHovering && (
                <div className="absolute inset-0 z-0 flex items-center justify-center">
                  <Button size="sm" variant="secondary" className="opacity-90" onClick={handlePreview}>
                    <Maximize2 className="mr-1 h-3.5 w-3.5" />
                    Preview
                  </Button>
                </div>
              )}
            </div>
          )
        }

        return (
          <div className="flex flex-col">
            <div className="line-clamp-3 rounded-md bg-gray-50 p-2 text-sm font-medium">
              {typeof item.content === 'string'
                ? item.content.length > 100
                  ? item.content?.substring(0, 100) + '...'
                  : item.content
                : 'Text content'}
            </div>
            {typeof item.content === 'string' && item.content.length > 0 && (
              <span className="mt-1.5 text-xs text-gray-500">{item.content.length} characters</span>
            )}
          </div>
        )

      case 'link':
        return (
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center gap-2">
              <span className="truncate text-sm font-medium">
                {typeof item.content === 'string'
                  ? (() => {
                      try {
                        const url = new URL(item.content.startsWith('http') ? item.content : `https://${item.content}`)
                        return url.hostname
                      } catch (e) {
                        return item.content
                      }
                    })()
                  : 'Link'}
              </span>
            </div>
            {typeof item.content === 'string' && (
              <Button
                variant="outline"
                size="sm"
                className="h-8 w-fit gap-1.5 text-xs"
                onClick={(e: any) => {
                  e.stopPropagation()
                  window.open(item.content.startsWith('http') ? item.content : `https://${item.content}`, '_blank')
                }}
              >
                <ExternalLink className="h-3.5 w-3.5" />
                Open link
              </Button>
            )}
          </div>
        )

      case 'file':
        return (
          <div className="flex flex-col gap-1.5">
            {item.content instanceof File ? (
              <div className="item-center flex flex-col justify-center">
                <div className="flex flex-col">
                  <span className="truncate text-sm font-medium">{item.content.name}</span>
                  <span className="text-xs text-gray-500">
                    {item.content.size / 1024 < 1024
                      ? `${(item.content.size / 1024).toFixed(1)} KB`
                      : `${(item.content.size / (1024 * 1024)).toFixed(1)} MB`}
                  </span>
                  {isHovering && (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <Button size="sm" variant="secondary" className="opacity-90" onClick={handlePreview}>
                        <Maximize2 className="mr-1 h-3.5 w-3.5" />
                        Preview
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="item-center flex flex-col justify-center">
                <span className="truncate text-sm font-medium">
                  {typeof item.content === 'string' ? item.content.split('/').pop() || 'File' : 'File'}
                </span>
                {typeof item.content === 'string' && (
                  <div>
                    {isHovering && (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <Button size="sm" variant="secondary" className="opacity-90" onClick={handlePreview}>
                          <Maximize2 className="mr-1 h-3.5 w-3.5" />
                          Preview
                        </Button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        )
    }
  }

  const renderPreviewContent = () => {
    switch (item.type) {
      case 'image':
        if (item.preview) {
          return (
            <div className="flex h-full w-full items-center justify-center">
              <img src={item.preview || '/placeholder.svg'} alt="Full preview" className="max-h-[80vh] max-w-full object-contain" />
            </div>
          )
        }
        break

      case 'video':
        if (typeof item.content === 'string') {
          return (
            <div className="aspect-video w-full">
              <iframe
                className="h-full w-full"
                src={buildImagePath(youtubeIdGet(item.content))}
                title="Video preview"
                frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              ></iframe>
            </div>
          )
        }
        break

      case 'text':
        if (typeof item.content === 'object' && !(item.content instanceof File)) {
          const textContent = item.content as {
            heading: string
            content: string
            format: 'plain' | 'markdown'
            plainTextContent?: string
          }

          return (
            <div className="flex flex-col gap-4">
              <h3 className="text-xl font-semibold">{textContent.heading}</h3>
              <div className="rounded-md bg-gray-50 p-4">
                {textContent.format === 'markdown' ? (
                  <div className="prose max-w-none" dangerouslySetInnerHTML={{ __html: textContent.content }} />
                ) : (
                  <p className="whitespace-pre-wrap">{textContent.plainTextContent || textContent.content}</p>
                )}
              </div>
            </div>
          )
        } else if (typeof item.content === 'string') {
          return (
            <div className="rounded-md bg-gray-50 p-4">
              <p className="whitespace-pre-wrap">{item.content}</p>
            </div>
          )
        }
        break

      case 'file':
        if (typeof item.content === 'string') {
          return (
            <div className="flex flex-col items-center gap-4">
              <p className="text-sm font-medium">File URL: {item.content.split('/').pop()}</p>
              <iframe src={buildImagePath(item.content)} title="File Preview" className="h-96 w-full rounded-md border"></iframe>
            </div>
          )
        }
        break
    }

    return null
  }

  return (
    <TooltipProvider>
      <Card
        className="group relative overflow-hidden transition-all hover:shadow-md"
        onMouseEnter={() => setIsHovering(true)}
        onMouseLeave={() => setIsHovering(false)}
      >
        <div className={`absolute top-0 left-0 h-full w-1 ${typeInfo?.color.split(' ')[0]}`}></div>
        <div className="p-3 pl-4">
          <div className="">
            <div className="relative z-20 flex items-start gap-3">
              <div className={`mt-0.5 rounded-full p-1.5 ${typeInfo?.color}`}>{typeInfo?.icon}</div>
              <div className="min-w-0 flex-1">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <Badge variant="outline" className={`${typeInfo?.color} border-0 font-normal`}>
                    {typeInfo?.label}
                  </Badge>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => onRemove(item)}
                        className="h-7 w-7 rounded-full opacity-70 transition-opacity hover:bg-red-50 hover:text-red-500 hover:opacity-100"
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>Remove item</p>
                    </TooltipContent>
                  </Tooltip>
                </div>
              </div>
            </div>
            {getContentPreview()}
          </div>
        </div>
      </Card>

      {/* Preview Modal */}
      <Dialog open={previewOpen} onOpenChange={setPreviewOpen}>
        <DialogContent className="sm:max-w-4xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <span className={`rounded-full p-1 ${typeInfo?.color}`}>{typeInfo?.icon}</span>
              {item.type === 'image'
                ? 'Image Preview'
                : item.type === 'video'
                  ? 'Video Preview'
                  : item.type === 'file'
                    ? 'File Preview'
                    : 'Preview'}
              {item.type === 'file' && item.content instanceof File && (
                <iframe
                  src={buildImagePath(URL.createObjectURL(item.content))}
                  title="File Preview"
                  className="mt-2 h-96 w-full rounded-md border"
                ></iframe>
              )}
            </DialogTitle>
          </DialogHeader>
          <div className="mt-2">{renderPreviewContent()}</div>
        </DialogContent>
      </Dialog>
    </TooltipProvider>
  )
}
