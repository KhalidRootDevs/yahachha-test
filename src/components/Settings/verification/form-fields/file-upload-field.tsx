'use client'

import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { cn } from '@/lib/utils'
import { buildImagePath } from '@/utils/buildImagePath'
import { Upload, X } from 'lucide-react'
import type React from 'react'
import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import ExamplePreviewModal from './example-preview-modal'

interface FileUploadFieldProps {
  label: string
  accept?: string
  error?: string
  required?: boolean
  onChange?: (files: File[] | null) => void
  value?: File[] | string | null
  example?: boolean
  disabled?: boolean
  imageUrl?: string
  sampleDownload?: boolean
}

export function FileUploadField({
  label,
  accept = '.jpeg,.jpg,.png,.webp',
  error,
  required,
  onChange,
  value,
  example,
  disabled,
  imageUrl,
  sampleDownload
}: FileUploadFieldProps) {
  const [dragActive, setDragActive] = useState(false)
  const [preview, setPreview] = useState<string | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)

  useEffect(() => {
    if (!value) {
      setPreview(null)
      return
    }

    if (typeof value === 'string') {
      const imageUrl = buildImagePath(value || '')
      setPreview(imageUrl ? imageUrl : '') // Direct image URL
    } else if (Array.isArray(value) && value.length > 0 && value[0] instanceof File) {
      const file = value[0]
      if (file.type.startsWith('image/')) {
        const reader = new FileReader()
        reader.onload = e => {
          setPreview(e.target?.result as string)
        }
        reader.readAsDataURL(file)
      }
    } else {
      setPreview(null)
    }
  }, [value])

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true)
    } else if (e.type === 'dragleave') {
      setDragActive(false)
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFiles(e.dataTransfer.files)
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFiles(e.target.files)
    }
  }

  const handleFiles = (fileList: FileList) => {
    const filesArray = Array.from(fileList)

    // Validate file size (5MB limit)
    const maxSize = 5 * 1024 * 1024 // 5MB in bytes
    const invalidFiles = filesArray.filter(file => file.size > maxSize)

    if (invalidFiles.length > 0) {
      toast.error(`File size must not exceed 5MB.`)
      return
    }

    // Validate file type (JPEG, JPG, PNG only)
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp']
    const invalidTypeFiles = filesArray.filter(file => !allowedTypes.includes(file.type))

    if (invalidTypeFiles.length > 0) {
      toast.error(`Only PNG, JPG, JPEG and WEBP files are allowed.`)
      return
    }

    onChange?.(filesArray)
  }

  const removeFile = () => {
    onChange?.(null)
    setPreview(null)
  }

  return (
    <>
      <div className="space-y-2">
        <Label className="text-sm font-medium">
          {label}
          {required && <span className="ml-1 text-red-500">*</span>}
          {example && (
            <span onClick={() => setIsModalOpen(true)} className="ml-2 cursor-pointer text-xs text-blue-500">
              Example
            </span>
          )}

          {sampleDownload && (
            <span
              onClick={() => {
                const link = document.createElement('a')
                link.href = '/files/company_board_minute.pdf'
                link.download = 'company_board_minute.pdf'
                link.click()
              }}
              className="ml-2 cursor-pointer text-xs text-blue-500"
            >
              Download Example
            </span>
          )}
        </Label>

        {preview ? (
          <div className="relative mt-1">
            <img src={preview || '/placeholder.svg'} alt="Preview" className="h-full w-full rounded-lg border object-cover" />
            <Button type="button" variant="destructive" size="sm" className="absolute top-2 right-2" onClick={removeFile}>
              <X className="h-4 w-4" />
            </Button>
          </div>
        ) : (
          <div
            className={cn(
              'mt-1 cursor-pointer rounded-lg border-2 border-dashed p-6 text-center transition-colors',
              dragActive ? 'border-blue-500 bg-blue-50' : 'border-gray-300',
              error && 'border-red-500',
              disabled && 'cursor-not-allowed opacity-50'
            )}
            onDragEnter={disabled ? undefined : handleDrag}
            onDragLeave={disabled ? undefined : handleDrag}
            onDragOver={disabled ? undefined : handleDrag}
            onDrop={disabled ? undefined : handleDrop}
            onClick={() => {
              if (disabled) return
              const input = document.getElementById(`file-${label.replace(/\s+/g, '-')}`)
              if (input) input.click()
            }}
          >
            <Upload className="mx-auto mb-2 h-8 w-8 text-gray-400" />
            <p className="text-sm text-gray-600">Upload Image</p>
            <p className="mt-1 text-xs text-gray-400">PNG/JPG/JPEG/WEBP (maximum 5MB)</p>
            <input id={`file-${label.replace(/\s+/g, '-')}`} type="file" accept={accept} onChange={handleChange} className="hidden" />
          </div>
        )}

        {error && <p className="text-sm text-red-500">{error}</p>}
      </div>
      {/* example preview modal */}
      <ExamplePreviewModal imageUrl={imageUrl} open={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </>
  )
}
