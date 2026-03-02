import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Upload, X } from 'lucide-react'
import React, { useRef, useState } from 'react'

interface FileModalProps {
  isOpen: boolean
  onClose: () => void
  onAdd: (file: File) => void
}
const AddInvoiceModal = ({ isOpen, onClose, onAdd }: FileModalProps) => {
  const [file, setFile] = useState<File | null>(null)
  const [error, setError] = useState('')
  const fileInputRef = useRef<HTMLInputElement>(null)

  const triggerFileInput = () => {
    fileInputRef.current?.click()
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const selectedFile = e.target.files[0]

      // Check file size (10MB = 10485760 bytes)
      if (selectedFile.size > 10 * 1024 * 1024) {
        setError('File size exceeds 10MB limit')
        return
      }

      setFile(selectedFile)
      setError('')
    }
  }

  const handleSubmit = () => {
    if (!file) {
      setError('Please select a file')
      return
    }

    onAdd(file)
    setFile(null)
    setError('')
    onClose()
  }

  return (
    <Dialog open={isOpen} onOpenChange={open => !open && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader className="flex flex-row items-center justify-between">
          <DialogTitle className="text-2xl font-bold">Add Vat Invoice</DialogTitle>
        </DialogHeader>

        <div className="py-4">
          <p className="text-gray-600">Upload vat document. Only one document can be added.</p>

          <div className="mt-6">
            <p className="mb-4 text-sm text-gray-500">Up to 10MB. Supported formats: Only PDF </p>

            {file ? (
              <div className="flex h-32 items-center justify-center rounded-md border border-gray-200 p-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="max-w-48 truncate text-sm lg:max-w-[16rem]">{file.name}</span>

                  <Button variant="ghost" size="sm" onClick={() => setFile(null)} className="h-8 w-8 rounded-full">
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ) : (
              <div
                className="flex cursor-pointer flex-col items-center justify-center rounded-md border-2 border-dashed border-gray-300 p-6 transition-colors hover:border-teal-600"
                onClick={triggerFileInput}
              >
                <Upload className="mb-2 h-8 w-8 text-gray-400" />
                <p className="text-sm font-medium">Click to upload a document</p>
                <p className="mt-1 text-xs text-gray-500">or drag and drop</p>
              </div>
            )}

            <input ref={fileInputRef} type="file" accept=".pdf" onChange={handleFileChange} className="hidden" />

            {error && <p className="mt-1 text-sm text-red-500">{error}</p>}
          </div>
        </div>

        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button className="bg-teal-600 hover:bg-teal-700" onClick={handleSubmit} disabled={!file}>
            Add
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}

export default AddInvoiceModal
