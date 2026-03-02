'use client'

import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import isValidURL from '@/utils/is-url'
import { useState } from 'react'

interface WebLinkModalProps {
  isOpen: boolean
  onClose: () => void
  onAdd: (url: string) => void
}

export default function WebLinkModal({ isOpen, onClose, onAdd }: WebLinkModalProps) {
  const [url, setUrl] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = () => {
    // Basic URL validation
    if (!url) {
      setError('Please enter a URL')
      return
    }
    if (!isValidURL(url)) {
      setError('Please enter a valid URL (e.g., https://example.com)')
      return false
    }

    try {
      // Check if it's a valid URL
      new URL(url.startsWith('http') ? url : `https://${url}`)
      onAdd(url)
      setUrl('')
      setError('')
      onClose()
    } catch (e) {
      setError('Please enter a valid URL')
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={open => !open && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader className="flex flex-row items-center justify-between">
          <DialogTitle className="text-2xl font-bold">Add a Web link</DialogTitle>
        </DialogHeader>

        <div className="py-4">
          <p className="text-gray-600">Only one link can be added at a time.</p>

          <div className="mt-6">
            <h3 className="mb-3 text-lg font-medium">Paste a web link to an article or website</h3>
            <Input
              placeholder="Article or website link"
              value={url}
              onChange={e => {
                setUrl(e.target.value)
                if (error) setError('')
              }}
              className="w-full"
            />
            {error && <p className="mt-1 text-sm text-red-500">{error}</p>}
          </div>

          {/* <div className="mt-4">
            <a href="#" className="text-teal-600 hover:underline">
              Does your video meet yaha chha guidline?
            </a>
          </div> */}
        </div>

        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button className="bg-teal-600 hover:bg-teal-700" onClick={handleSubmit}>
            Add
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
