'use client'

import ImagePreview from '@/components/custom/image-preview'
import ImageUploader from '@/components/custom/image-uploader'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { useState } from 'react'
import toast from 'react-hot-toast'

interface ImageModalProps {
  isOpen: boolean
  onClose: () => void
  onAdd: (file: File) => void
}

export default function ImageModal({ isOpen, onClose, onAdd }: ImageModalProps) {
  const [image, setImage] = useState<File | null>(null)
  const [error, setError] = useState('')

  const handleImageSelect = (file: File) => {
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png']
    if (!validTypes.includes(file.type)) {
      toast.error('Only JPEG, JPG, and PNG files are allowed.')
      return
    }

    const maxSize = 2 * 1024 * 1024 // 2MB
    if (file.size > maxSize) {
      toast.error('File size must be less than 2MB.')
      return
    }

    setImage(file)
    setError('')
  }

  const handleSubmit = () => {
    if (!image) {
      setError('Please select an image')
      return
    }

    onAdd(image)
    setImage(null)
    setError('')
    onClose()
  }

  return (
    <Dialog open={isOpen} onOpenChange={open => !open && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader className="flex flex-row items-center justify-between">
          <DialogTitle className="text-2xl font-bold">Add Image</DialogTitle>
        </DialogHeader>

        <div className="py-4">
          <p className="text-gray-600">Upload an image to enhance your project.</p>
          <div className="mt-6">
            {image ? (
              <div className="flex flex-col items-center">
                <ImagePreview file={image} onRemove={() => setImage(null)} previewSize="md" />
                <p className="mt-2 max-w-60 text-sm wrap-break-word lg:max-w-100">{image?.name}</p>
              </div>
            ) : (
              <ImageUploader
                onImageSelect={handleImageSelect}
                name="project_image"
                accept=".jpeg, .jpg, .png"
                dragDropText="Drag and drop your image here"
                supportedFormats="Supported formats: JPEG, JPG, PNG. Max size: 2 MB. Recommended aspect ratio: 1200×800."
              />
            )}

            {error && <p className="mt-1 text-sm text-red-500">{error}</p>}
          </div>
        </div>

        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button className="bg-teal-600 hover:bg-teal-700" onClick={handleSubmit} disabled={!image}>
            Add
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
