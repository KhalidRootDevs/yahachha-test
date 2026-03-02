'use client'

import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { setCredentials } from '@/store/features/auth/authSlice'
import { useUpdateOwnProfileMutation } from '@/store/features/user/userApi'
import { Upload, X, Crop, RotateCcw } from 'lucide-react'
import { useRef, useState, useCallback } from 'react'
import toast from 'react-hot-toast'
import { useDispatch } from 'react-redux'
import Cropper, { Area } from 'react-easy-crop'
import { getCroppedImg } from '@/lib/utils'

interface EditProfileImgModalProps {
  isOpen: boolean
  onClose: () => void
  onSave: (title: string) => void
  currentImage?: string
  userId?: string
  hasDefaultImage?: boolean
}

export default function EditProfileImgModal({ isOpen, onClose, currentImage, userId, hasDefaultImage }: EditProfileImgModalProps) {
  const [profilePhotoPreview, setProfilePhotoPreview] = useState<string>('')
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [isUploading, setIsUploading] = useState(false)
  const [isDragging, setIsDragging] = useState(false)
  const [showCrop, setShowCrop] = useState(false)
  const [crop, setCrop] = useState({ x: 0, y: 0 })
  const [zoom, setZoom] = useState(1)
  const [rotation, setRotation] = useState(0)
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<Area | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const dispatch = useDispatch()
  const [updateUser] = useUpdateOwnProfileMutation()

  const MAX_FILE_SIZE = 5 * 1024 * 1024 // 5MB
  const VALID_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp']

  const validateFile = (file: File): boolean => {
    if (!VALID_TYPES.includes(file.type)) {
      toast.error('Only JPG, JPEG, PNG, and WEBP formats are allowed')
      return false
    }
    if (file.size > MAX_FILE_SIZE) {
      toast.error('File size must not exceed 5 MB')
      return false
    }
    return true
  }

  const onCropComplete = useCallback((_: Area, croppedAreaPixels: Area) => {
    setCroppedAreaPixels(croppedAreaPixels)
  }, [])

  const handleProfilePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0]

      if (!validateFile(file)) {
        e.target.value = '' // reset input
        return
      }

      setSelectedFile(file)

      const reader = new FileReader()
      reader.onloadend = () => {
        setProfilePhotoPreview(reader.result as string)
        setShowCrop(true) // Show crop interface after selecting image
      }
      reader.readAsDataURL(file)
    }
  }

  const removeImage = () => {
    setProfilePhotoPreview('')
    setSelectedFile(null)
    setShowCrop(false)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const triggerFileInput = () => {
    fileInputRef.current?.click()
  }

  const handleSave = async () => {
    setIsUploading(true)
    const toastId = toast.loading('Updating profile...')

    try {
      let finalFile = selectedFile

      // If we have a cropped area, create the cropped image
      if (showCrop && croppedAreaPixels && profilePhotoPreview) {
        try {
          const croppedImage = await getCroppedImg(profilePhotoPreview, croppedAreaPixels, rotation)

          // Convert blob to file
          finalFile = new File([croppedImage], selectedFile?.name || 'avatar.jpg', {
            type: 'image/jpeg',
            lastModified: Date.now()
          })
        } catch (error) {
          console.error('Error cropping image:', error)
          toast.error('Failed to crop image. Using original instead.')
        }
      }

      const formData = new FormData()
      if (finalFile) {
        formData.append('avatar', finalFile)
      }

      const res = await updateUser(finalFile ? formData : { avatar: null }).unwrap()
      if (res?.user) {
        dispatch(setCredentials({ user: res }))
        toast.success('Profile updated successfully', { id: toastId })
        setProfilePhotoPreview('')
      } else {
        toast.success('Saved', { id: toastId })
      }
      onClose()
    } catch (error) {
      toast.error(`Update failed: ${(error as Error).message}`, { id: toastId })
    } finally {
      setIsUploading(false)
    }
  }

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    setIsDragging(false)

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const file = e.dataTransfer.files[0]

      if (!validateFile(file)) return

      setSelectedFile(file)

      const reader = new FileReader()
      reader.onloadend = () => {
        setProfilePhotoPreview(reader.result as string)
        setShowCrop(true) // Show crop interface after dropping image
      }
      reader.readAsDataURL(file)
    }
  }

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    setIsDragging(true)
  }

  const handleDragLeave = () => {
    setIsDragging(false)
  }

  const resetCrop = () => {
    setCrop({ x: 0, y: 0 })
    setZoom(1)
    setRotation(0)
  }

  return (
    <Dialog open={isOpen} onOpenChange={open => !open && onClose()}>
      <DialogContent className="max-w-[95vw] rounded-lg sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-lg sm:text-xl">{showCrop ? 'Crop Your Profile Picture' : 'Update Profile Picture'}</DialogTitle>
        </DialogHeader>

        <div className="flex flex-col items-center space-y-4 py-2 sm:py-4">
          {profilePhotoPreview ? (
            <div className="relative w-full">
              {showCrop ? (
                <>
                  <div className="relative h-64 w-full">
                    <Cropper
                      image={profilePhotoPreview}
                      crop={crop}
                      zoom={zoom}
                      rotation={rotation}
                      aspect={1} // Square aspect ratio for profile pictures
                      onCropChange={setCrop}
                      onZoomChange={setZoom}
                      onCropComplete={onCropComplete}
                      showGrid={false}
                      cropShape="round"
                      style={{
                        containerStyle: {
                          borderRadius: '8px'
                        },
                        cropAreaStyle: {
                          border: '2px solid white'
                        }
                      }}
                    />
                  </div>

                  <div className="mt-4 space-y-3">
                    <div>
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

                    <div>
                      <label className="mb-1 block text-sm font-medium text-gray-700">Rotation: {rotation}°</label>
                      <input
                        type="range"
                        value={rotation}
                        min={-180}
                        max={180}
                        step={1}
                        onChange={e => setRotation(Number(e.target.value))}
                        className="w-full"
                      />
                    </div>

                    <Button variant="outline" size="sm" onClick={resetCrop} className="w-full">
                      <RotateCcw className="mr-2 h-4 w-4" />
                      Reset
                    </Button>
                  </div>
                </>
              ) : (
                <>
                  <img
                    src={profilePhotoPreview || ''}
                    alt="Profile preview"
                    className="mx-auto h-48 w-48 rounded-full border object-cover sm:h-64 sm:w-64"
                  />
                  <Button
                    variant="destructive"
                    size="icon"
                    className="absolute top-0 right-0 h-7 w-7 rounded-full sm:h-8 sm:w-8"
                    onClick={removeImage}
                    disabled={isUploading}
                  >
                    <X className="h-3 w-3 sm:h-4 sm:w-4" />
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    className="absolute bottom-0 left-1/2 -translate-x-1/2 transform"
                    onClick={() => setShowCrop(true)}
                    disabled={isUploading}
                  >
                    <Crop className="mr-2 h-4 w-4" />
                    Crop
                  </Button>
                </>
              )}
            </div>
          ) : (
            <div
              className={`flex h-48 w-full cursor-pointer flex-col items-center justify-center rounded-md border-2 border-dashed p-4 transition-colors sm:h-64 sm:p-6 ${
                isDragging ? 'border-primary bg-primary/10' : 'border-gray-300'
              }`}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={triggerFileInput}
            >
              <div className="flex flex-col items-center gap-2 text-center">
                <Upload className="h-8 w-8 text-gray-400 sm:h-10 sm:w-10" />
                <p className="text-sm font-medium">Drag and drop your image here</p>
                <p className="text-xs text-gray-500">or</p>
                <Button
                  variant="outline"
                  size="sm"
                  className="mt-2"
                  disabled={isUploading}
                  onClick={(e: any) => {
                    e.stopPropagation()
                    triggerFileInput()
                  }}
                >
                  Select Image
                </Button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".jpg,.jpeg,.png,.webp"
                  onChange={handleProfilePhotoChange}
                  className="hidden"
                />
                <p className="mt-2 text-xs text-gray-500">Supported formats: JPG, JPEG, PNG, WEBP (Max 5 MB)</p>
              </div>
            </div>
          )}
        </div>

        <DialogFooter className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-between sm:gap-0">
          {showCrop ? (
            <Button variant="outline" onClick={() => setShowCrop(false)} disabled={isUploading} className="w-full sm:w-auto">
              Back
            </Button>
          ) : (
            <Button variant="outline" onClick={onClose} disabled={isUploading} className="w-full sm:w-auto">
              Cancel
            </Button>
          )}

          <Button onClick={handleSave} disabled={isUploading || !selectedFile} className="w-full sm:w-auto">
            {isUploading ? 'Uploading...' : 'Save'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
