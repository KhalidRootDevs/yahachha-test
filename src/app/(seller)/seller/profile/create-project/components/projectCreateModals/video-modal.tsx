'use client'

import type React from 'react'

import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Separator } from '@/components/ui/separator'
import { AlertCircle, Upload, X } from 'lucide-react'
import { useRef, useState } from 'react'
import toast from 'react-hot-toast'

interface VideoModalProps {
  isOpen: boolean
  onClose: () => void
  onAdd: (data: { type: 'link' | 'file'; content: string | File }) => void
}

export default function VideoModal({ isOpen, onClose, onAdd }: VideoModalProps) {
  const [videoUrl, setVideoUrl] = useState('')
  const [videoFile, setVideoFile] = useState<File | null>(null)
  const [error, setError] = useState('')
  const [activeMethod, setActiveMethod] = useState<'link' | 'file' | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleUrlSubmit = () => {
    if (!videoUrl) {
      setError('Please enter a video URL')
      return
    }

    // Basic validation for YouTube or Vimeo URLs
    const youtubeRegex = /^(https?:\/\/)?(www\.)?(youtube\.com|youtu\.be)\/.+$/
    const vimeoRegex = /^(https?:\/\/)?(www\.)?(vimeo\.com)\/.+$/

    if (!youtubeRegex.test(videoUrl) && !vimeoRegex.test(videoUrl)) {
      setError('Please enter a valid YouTube or Vimeo URL')
      return
    }

    onAdd({ type: 'link', content: videoUrl })
    resetForm()
    onClose()
  }

  const handleFileUpload = () => {
    if (videoFile) {
      onAdd({ type: 'file', content: videoFile })
      resetForm()
      onClose()
    }
  }

  const resetForm = () => {
    setVideoUrl('')
    setVideoFile(null)
    setError('')
    setActiveMethod(null)
  }

  const triggerFileInput = () => {
    if (activeMethod === 'link' && videoUrl) {
      toast.error('Please clear the video URL first or use the URL method')
      return
    }
    fileInputRef.current?.click()
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0]

      // Check file size (100MB)
      if (file.size > 50 * 1024 * 1024) {
        setError('File size exceeds 50MB limit')
        return
      }

      setVideoFile(file)
      setActiveMethod('file')
      setError('')
    }
  }

  const handleUrlChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const url = e.target.value
    setVideoUrl(url)

    if (url) {
      setActiveMethod('link')
      // Clear video file if URL is entered and a file was previously selected
      if (videoFile) {
        setVideoFile(null)
      }
    } else {
      // If URL is cleared, reset the active method
      setActiveMethod(null)
    }

    setError('')
  }

  const handleClearFile = () => {
    setVideoFile(null)
    setActiveMethod(null)
    setError('')
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={open => !open && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader className="flex flex-row items-center justify-between">
          <DialogTitle className="text-2xl font-bold">Add video</DialogTitle>
        </DialogHeader>

        <div className="py-4">
          <p className="text-gray-600">Choose one method to add a video to your project - either paste a link or upload a file.</p>

          {error && (
            <div className="mt-4 flex items-center gap-2 rounded-md bg-red-50 p-3 text-red-600">
              <AlertCircle className="h-5 w-5" />
              <p>{error}</p>
            </div>
          )}

          <div className="mt-6">
            <h3 className="mb-3 text-lg font-medium">Paste a link to your video</h3>
            <Input
              placeholder="Youtube Video link"
              value={videoUrl}
              onChange={handleUrlChange}
              className={`w-full ${activeMethod === 'file' ? 'cursor-not-allowed opacity-50' : ''}`}
              disabled={activeMethod === 'file'}
              onClick={() => activeMethod === 'file' && toast.error('Please remove the uploaded file first to use a video link')}
            />
          </div>

          <Separator className="my-6" />

          <div className="mt-6">
            <h3 className="mb-3 text-lg font-medium">Upload your video</h3>
            <p className="mb-4 text-sm text-gray-500">Up to 50MB. Maximum 1 video.</p>

            {videoFile ? (
              <div className="rounded-md border border-gray-200 p-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm">{videoFile.name}</span>
                  <Button variant="ghost" size="sm" onClick={handleClearFile} className="h-8 w-8 rounded-full">
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ) : (
              <Button
                variant="outline"
                className={`flex w-full items-center justify-center gap-2 border-teal-600 text-teal-600 ${
                  activeMethod === 'link' && videoUrl ? 'cursor-not-allowed opacity-50' : ''
                }`}
                onClick={triggerFileInput}
                disabled={activeMethod === 'link' && !!videoUrl}
              >
                <Upload className="h-5 w-5" />
                Upload Video
              </Button>
            )}

            <input ref={fileInputRef} type="file" accept="video/*" onChange={handleFileChange} className="hidden" />
          </div>

          {/* <div className="mt-4">
            <a href="#" className="text-teal-600 hover:underline">
              Does your video meet yaha chha guideline?
            </a>
          </div> */}
        </div>

        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button
            className="bg-teal-600 hover:bg-teal-700"
            onClick={videoFile ? handleFileUpload : handleUrlSubmit}
            disabled={!videoUrl && !videoFile}
          >
            Add
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
