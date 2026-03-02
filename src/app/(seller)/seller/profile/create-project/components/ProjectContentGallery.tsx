'use client'

import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { buildImagePath } from '@/utils/buildImagePath'
import { ImageIcon, X } from 'lucide-react'
import { useState } from 'react'

interface ContentItem {
  id: string
  type: string
  content: string | File
  preview?: string
}

interface ProjectContentGalleryProps {
  items: ContentItem[]
  onRemove: (id: string) => void
}

export default function ProjectContentGallery({ items, onRemove }: ProjectContentGalleryProps) {
  const [previewOpen, setPreviewOpen] = useState(false)
  const [currentImage, setCurrentImage] = useState<ContentItem | null>(null)

  // Filter only image items
  const imageItems = items.filter(item => item.type === 'image' && item.preview)

  if (imageItems.length === 0) {
    return null
  }

  const handlePreview = (item: ContentItem) => {
    setCurrentImage(item)
    setPreviewOpen(true)
  }

  return (
    <div className="mb-6">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="flex items-center gap-2 text-lg font-medium">
          <ImageIcon className="h-5 w-5 text-emerald-600" />
          Image Gallery
          <span className="ml-1 rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-700">{imageItems.length}</span>
        </h3>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
        {imageItems.map(item => (
          <Card key={item.id} className="group relative overflow-hidden">
            <div className="relative aspect-square cursor-pointer overflow-hidden" onClick={() => handlePreview(item)}>
              <img
                src={buildImagePath(item.preview) || '/placeholder.svg'}
                alt="Image preview"
                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-black/0 transition-colors group-hover:bg-black/10"></div>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={(e: any) => {
                e.stopPropagation()
                onRemove(item.id)
              }}
              className="absolute top-1 right-1 h-6 w-6 rounded-full bg-black/20 opacity-0 transition-opacity group-hover:opacity-100 hover:bg-red-500"
            >
              <X className="h-3 w-3 text-white" />
            </Button>
          </Card>
        ))}
      </div>

      {/* Preview Modal */}
      <Dialog open={previewOpen} onOpenChange={setPreviewOpen}>
        <DialogContent className="sm:max-w-4xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <ImageIcon className="h-5 w-5 text-emerald-600" />
              Image Preview
            </DialogTitle>
          </DialogHeader>
          <div className="mt-2 flex h-full w-full items-center justify-center">
            {currentImage && currentImage.preview && (
              <img src={currentImage.preview || '/placeholder.svg'} alt="Full preview" className="max-h-[80vh] max-w-full object-contain" />
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
