'use client'

import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Textarea } from '@/components/ui/textarea'
import { useEffect, useRef, useState } from 'react'
import SunEditor from 'suneditor-react'

interface TextModalProps {
  isOpen: boolean
  onClose: () => void
  onAdd: (data: { heading: string; content: string; format: 'plain' | 'markdown'; plainTextContent: string }) => void
}

export default function TextModal({ isOpen, onClose, onAdd }: TextModalProps) {
  const [activeTab, setActiveTab] = useState<'plain' | 'markdown'>('plain')
  const [heading, setHeading] = useState('')
  const [markdownContent, setMarkdownContent] = useState('')
  const [plainTextContent, setPlainTextContent] = useState('')
  const [error, setError] = useState('')
  const editor = useRef(null)

  // Reset form when modal opens
  useEffect(() => {
    if (isOpen) {
      setHeading('')
      setMarkdownContent('')
      setPlainTextContent('')
      setError('')
    }
  }, [isOpen])

  // Validate the form data
  const validateForm = (): boolean => {
    // Check heading
    if (!heading.trim()) {
      setError('Please enter a heading')
      return false
    }

    if (heading.length > 100) {
      setError('Heading cannot exceed 100 characters')
      return false
    }

    // Check content based on active tab
    if (activeTab === 'plain') {
      if (!plainTextContent.trim()) {
        setError('Please enter some text content')
        return false
      }

      if (plainTextContent.length > 2000) {
        setError('Plain text content cannot exceed 2000 characters')
        return false
      }
    } else {
      // Markdown validation
      if (!markdownContent.trim()) {
        setError('Please enter some markdown content')
        return false
      }

      if (markdownContent.trim().length < 50) {
        setError('Content cannot be less than 50 characters')
        return false
      }

      if (markdownContent.length > 2000) {
        setError('Markdown content cannot exceed 2000 characters')
        return false
      }
    }

    return true
  }

  const handleSubmit = () => {
    // Validate form before submission
    if (!validateForm()) {
      return
    }

    // If validation passes, proceed with submission
    onAdd({
      heading: heading.trim(),
      content: activeTab === 'markdown' ? markdownContent.trim() : plainTextContent.trim(),
      format: activeTab,
      plainTextContent: plainTextContent.trim()
    })

    // Reset form
    setHeading('')
    setMarkdownContent('')
    setPlainTextContent('')
    setError('')
    onClose()
  }

  // Handle tab change
  const handleTabChange = (value: string) => {
    setActiveTab(value as 'plain' | 'markdown')
    setError('') // Clear errors when switching tabs
  }

  return (
    <Dialog open={isOpen} onOpenChange={open => !open && onClose()}>
      <DialogContent className="max-h-[600px] overflow-y-auto sm:max-w-2xl">
        <DialogHeader className="flex flex-row items-center justify-between">
          <DialogTitle className="text-2xl font-bold">Add Text</DialogTitle>
        </DialogHeader>

        <div className="py-4">
          <Tabs defaultValue="plain" value={activeTab} onValueChange={handleTabChange}>
            <TabsList className="grid w-full grid-cols-2 content-center rounded-md bg-gray-100 p-0.5">
              <TabsTrigger value="plain" className="text-base transition-all data-[state=active]:bg-white data-[state=active]:shadow-sm">
                Plain Text
              </TabsTrigger>
              <TabsTrigger value="markdown" className="text-base transition-all data-[state=active]:bg-white data-[state=active]:shadow-sm">
                Markdown
              </TabsTrigger>
            </TabsList>

            <div className="mt-4">
              <label className="mb-2 block text-lg font-medium">Heading</label>
              <Input
                placeholder="Enter your heading"
                value={heading}
                onChange={e => {
                  setHeading(e.target.value)
                  if (error && e.target.value.trim()) {
                    setError('')
                  }
                }}
                className="mb-4"
              />
              {heading.length > 0 && <p className="mb-2 text-xs text-gray-500">{heading.length}/100 characters</p>}
            </div>

            <TabsContent
              value="plain"
              className="data-[state=active]:animate-in data-[state=inactive]:animate-out data-[state=inactive]:fade-out-0 data-[state=active]:fade-in-0 data-[state=inactive]:zoom-out-95 data-[state=active]:zoom-in-95 mt-0 transition-all duration-300 ease-in-out data-[state=inactive]:opacity-0"
            >
              <Textarea
                placeholder="Enter your text here..."
                value={plainTextContent}
                onChange={e => {
                  setPlainTextContent(e.target.value)
                  if (error) setError('')
                }}
                className="min-h-[200px] w-full"
              />
              {plainTextContent.length > 0 && <p className="mt-2 text-xs text-gray-500">{plainTextContent.length}/2000 characters</p>}
            </TabsContent>

            <TabsContent
              value="markdown"
              className="data-[state=active]:animate-in data-[state=inactive]:animate-out data-[state=inactive]:fade-out-0 data-[state=active]:fade-in-0 data-[state=inactive]:zoom-out-95 data-[state=active]:zoom-in-95 mt-0 transition-all duration-300 ease-in-out data-[state=inactive]:opacity-0"
            >
              {activeTab === 'markdown' && (
                <>
                  <SunEditor
                    setContents={markdownContent}
                    onChange={newContent => {
                      setMarkdownContent(newContent)
                      if (error) setError('')
                    }}
                  />
                  {markdownContent.length > 0 && (
                    <p className="mt-2 text-xs text-gray-500">
                      {markdownContent.length}/2000 characters
                      {markdownContent.length < 50 && ' (minimum 50 characters required)'}
                    </p>
                  )}
                </>
              )}
            </TabsContent>
          </Tabs>

          {error && <p className="mt-2 text-sm text-red-500">{error}</p>}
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
