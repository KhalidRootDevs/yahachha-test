'use client'

import { Button } from '@/components/ui/button'
import { cn, getCropContainerHeight } from '@/lib/utils'
import { useUpdateSellerMutation } from '@/store/features/seller/sellerApi'
import { useCallback, useEffect, useRef, useState } from 'react'
import Cropper, { Area } from 'react-easy-crop'
import toast from 'react-hot-toast'
import { getCroppedImg } from './createImage'

export default function CoverPhoto({
  src,
  coverPhotoPreviewClass,
  ownProfile
}: {
  src?: string
  coverPhotoPreviewClass?: string
  ownProfile?: boolean
}) {
  const [coverPhotoPreview, setCoverPhotoPreview] = useState<string | null>(src || null)
  const [updateSeller, { isLoading }] = useUpdateSellerMutation()
  const [showCropModal, setShowCropModal] = useState(false)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [crop, setCrop] = useState({ x: 0, y: 0 })
  const [zoom, setZoom] = useState(1)
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<Area | null>(null)
  const [imageSrc, setImageSrc] = useState<string | null>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const [containerWidth, setContainerWidth] = useState(0)

  useEffect(() => {
    setCoverPhotoPreview(src || null)
  }, [src])

  // Update container width on resize for responsive cropping
  useEffect(() => {
    const updateSize = () => {
      if (containerRef.current) {
        setContainerWidth(containerRef.current.offsetWidth)
      }
    }

    updateSize()
    window.addEventListener('resize', updateSize)

    return () => window.removeEventListener('resize', updateSize)
  }, [])

  const onCropComplete = useCallback((_: Area, croppedAreaPixels: Area) => {
    setCroppedAreaPixels(croppedAreaPixels)
  }, [])

  const handleCoverPhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0]
      if (!file) return

      // Validate file type
      const validTypes = ['image/jpeg', 'image/jpg', 'image/png']
      if (!validTypes.includes(file.type)) {
        toast.error('Only JPG, JPEG, and PNG files are allowed.')
        return
      }

      // Validate file size (max 5MB)
      const maxSize = 5 * 1024 * 1024 // 5MB
      if (file.size > maxSize) {
        toast.error('File size must be less than 5MB.')
        return
      }

      setSelectedFile(file)

      // Create a preview for cropping
      const reader = new FileReader()
      reader.onloadend = () => {
        setImageSrc(reader.result as string)
        setShowCropModal(true)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleCropComplete = async () => {
    if (!imageSrc || !croppedAreaPixels) return

    const toastId = toast.loading('Cropping image...')
    try {
      const croppedImage = await getCroppedImg(imageSrc, croppedAreaPixels)

      // Convert blob to file
      const file = new File([croppedImage], selectedFile?.name || 'cover.jpg', {
        type: 'image/jpeg',
        lastModified: Date.now()
      })

      await handleUploadCoverPhoto(file)
      setShowCropModal(false)
      setImageSrc(null)
      setSelectedFile(null)
      toast.success('Cover photo updated successfully', { id: toastId })
    } catch (error) {
      toast.error(`Cropping failed: ${(error as Error).message}`, { id: toastId })
    }
  }

  const handleUploadCoverPhoto = async (file: File) => {
    try {
      const formData = new FormData()
      formData.append('cover', file)
      const res = await updateSeller(formData).unwrap()
      setCoverPhotoPreview(res.cover)
      setSelectedFile(null)
      setCoverPhotoPreview(null)
      setImageSrc(null)
      setShowCropModal(false)
    } catch (error) {
      throw new Error(`Upload failed: ${(error as Error).message}`)
    }
  }

  const cancelCrop = () => {
    setShowCropModal(false)
    setImageSrc(null)
    setSelectedFile(null)
  }

  return (
    <>
      <section className="banner relative mx-auto w-full max-w-7xl select-none" ref={containerRef}>
        <div className="relative aspect-7/2 h-auto w-full sm:aspect-18/5 md:aspect-18/5">
          <img
            src={coverPhotoPreview || src || '/cover-photo-default.jpg'}
            alt="Cover Photo"
            className={cn('h-full w-full', coverPhotoPreviewClass)}
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 80vw, 1200px"
          />

          {/* Optional overlay for better text visibility */}
          <div className="absolute inset-0 bg-linear-to-t from-black/30 to-transparent opacity-50"></div>
        </div>

        {ownProfile && (
          <div className="absolute top-1/2 left-1/2 m-0 h-fit w-fit -translate-x-1/2 -translate-y-1/2 transform cursor-pointer rounded-lg bg-black px-4 py-1 text-white opacity-70 transition-opacity duration-200 hover:opacity-90 sm:px-6">
            <div className="relative h-full w-full">
              <input
                type="file"
                accept=".jpg, .jpeg, .png"
                disabled={isLoading}
                onChange={handleCoverPhotoChange}
                name="cover_photo"
                className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
              />
              <span className={`text-xs sm:text-sm ${isLoading && 'text-muted-foreground'}`}>
                {isLoading ? 'Uploading...' : 'Change Cover'}
              </span>
            </div>
          </div>
        )}
      </section>

      {/* Crop Modal */}
      {showCropModal && imageSrc && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
          <div className="relative w-full max-w-4xl rounded-lg bg-white p-4 sm:p-6">
            <h2 className="mb-4 text-lg font-semibold sm:text-xl">Crop Your Cover Photo</h2>

            <div className="relative" style={{ height: getCropContainerHeight(), width: '100%' }}>
              <Cropper
                image={imageSrc}
                crop={crop}
                zoom={zoom}
                aspect={29 / 8} // Responsive aspect ratio
                onCropChange={setCrop}
                onZoomChange={setZoom}
                onCropComplete={onCropComplete}
                showGrid={true}
                cropShape="rect"
                style={{
                  containerStyle: {
                    backgroundColor: '#f0f0f0',
                    borderRadius: '8px'
                  },
                  cropAreaStyle: {
                    border: '2px dashed white'
                  }
                }}
              />
            </div>

            <div className="mt-4 space-y-4">
              <div className="px-2">
                <label className="mb-1 block text-sm font-medium text-gray-700">Zoom: {Math.round(zoom * 100)}%</label>
                <input
                  type="range"
                  value={zoom}
                  min={1}
                  max={3}
                  step={0.1}
                  onChange={e => setZoom(Number(e.target.value))}
                  className="w-full"
                />
              </div>

              <div className="flex flex-col gap-3 sm:flex-row sm:space-x-4">
                <button
                  onClick={cancelCrop}
                  className="flex-1 rounded-md bg-gray-300 px-4 py-2 text-gray-700 transition-colors hover:bg-gray-400"
                >
                  Cancel
                </button>
                <Button
                  onClick={handleCropComplete}
                  disabled={isLoading}
                  className="flex-1 rounded-md px-4 py-2 transition-colors disabled:opacity-50"
                >
                  {isLoading ? 'Uploading...' : 'Apply Crop'}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
