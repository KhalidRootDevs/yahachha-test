'use client'

import { Download, FileText } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { useState } from 'react'

import Modal from '@/components/custom/modal'
import DownloadButton from '@/components/shared/DownloadButton'
import { cn } from '@/lib/utils'
import { buildImagePath } from '@/utils/buildImagePath'

interface ViewCertificateModalProps {
  isOpen: boolean
  onClose: () => void
  certificate: {
    title: string
    image: string | { url: string; id: string }
    imageType?: string
  }
}

export default function ViewCertificateModal({ isOpen, onClose, certificate }: ViewCertificateModalProps) {
  // Handle image URL format (string or object)
  const imageUrl = typeof certificate?.image === 'string' ? certificate?.image : certificate?.image?.url
  const isPdf = imageUrl?.toLowerCase().endsWith('.pdf') || certificate?.imageType === 'pdf'
  const [isLoading, setIsLoading] = useState(false)

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      header={certificate?.title}
      contentClass={cn('hide-scrollbar max-h-[90vh] overflow-y-auto', {
        'sm:max-w-3xl lg:max-w-5xl': !isPdf
      })}
    >
      <div className="">
        {isPdf ? (
          <div className="mt-4 flex flex-col items-center justify-center rounded-lg bg-gray-50 p-6 text-center">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-red-100 p-4">
              <FileText className="h-12 w-12 text-red-500" />
            </div>
            <h2 className="mb-4 max-w-[20rem] text-xl font-medium">{certificate?.title}</h2>
            <div className="flex flex-wrap gap-3">
              <Link
                href={buildImagePath(imageUrl)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center rounded-md bg-gray-200 px-4 py-2 font-medium text-gray-800 transition-colors hover:bg-gray-300"
              >
                <FileText className="mr-2 h-5 w-5" />
                View PDF
              </Link>

              <DownloadButton
                onLoadingChange={setIsLoading}
                url={imageUrl}
                name={certificate.title}
                className={`inline-flex items-center rounded-md bg-gray-200 px-4 py-2 font-medium text-gray-800 transition-colors hover:bg-gray-300 ${
                  isLoading ? 'cursor-not-allowed opacity-70' : ''
                }`}
              >
                <Download className={`mr-2 h-4 w-4 ${isLoading && 'animate-bounce'}`} />
                Download
              </DownloadButton>
            </div>
          </div>
        ) : (
          <div className="relative mt-4 aspect-video w-full overflow-hidden rounded-lg">
            <Image
              src={buildImagePath(imageUrl) || '/placeholder.svg?height=600&width=800&query=certificate'}
              alt={certificate?.title}
              fill
              className="object-contain"
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 80vw, 70vw"
            />
            <DownloadButton
              onLoadingChange={setIsLoading}
              url={buildImagePath(imageUrl)}
              name={certificate?.title}
              className={`absolute right-4 bottom-4 inline-flex items-center rounded-md bg-white/90 px-3 py-2 text-sm font-medium text-gray-800 shadow-md backdrop-blur-sm transition-colors hover:bg-white ${
                isLoading ? 'cursor-not-allowed opacity-70' : ''
              }`}
            >
              <Download className={`mr-2 h-4 w-4 ${isLoading && 'animate-bounce'}`} />
              Download
            </DownloadButton>
          </div>
        )}
      </div>
    </Modal>
  )
}
