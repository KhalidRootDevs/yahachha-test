'use client'

import ProjectContentGallery from './ProjectContentGallery'
import ProjectContentItem from './ProjectContentItem'

export type ContentType = 'image' | 'video' | 'text' | 'link' | 'file'

interface ContentItem {
  id: string
  type: ContentType
  content: string | File
  preview?: string
}

interface ProjectContentSectionProps {
  items: ContentItem[]
  onRemoveItem: (id: string) => void
}

export default function ProjectContentSection({ items, onRemoveItem }: ProjectContentSectionProps) {
  // Filter out image items for the regular list
  const imageItems = items.filter(item => item.type === 'image')
  const nonImageItems = items.filter(item => item.type !== 'image')

  return (
    <div className="space-y-4">
      {/* Image Gallery Section */}
      {imageItems.length > 0 && <ProjectContentGallery items={imageItems} onRemove={onRemoveItem} />}

      {/* Other Content Items */}
      {nonImageItems.length > 0 && (
        <div className="space-y-3">
          {nonImageItems.map(item => (
            <ProjectContentItem key={item.id} item={item} onRemove={onRemoveItem} />
          ))}
        </div>
      )}

      {items.length === 0 && (
        <div className="rounded-md border border-dashed p-6 text-center">
          <p className="text-muted-foreground">No content items added yet</p>
        </div>
      )}
    </div>
  )
}
