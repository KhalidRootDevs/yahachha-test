'use client'

import { Card, CardContent } from '@/components/ui/card'
import { cn } from '@/lib/utils'
import { useDeleteCertificationMutation } from '@/store/features/seller/sellerApi'
import { motion } from 'framer-motion'
import { Eye, FileText, Pencil, Trash2 } from 'lucide-react'
import Image from 'next/image'
import { useState } from 'react'

import DeleteConfirmationDialog from '@/components/shared/delete-certificate-dialog'
import { buildImagePath } from '@/utils/buildImagePath'
import { format } from 'date-fns'
import EditCertificateModal from './edit-certificate-modal'
import ViewCertificateModal from './view-certificate-modal'

interface CertificateCardProps {
  isEdit: boolean
  certificate: {
    id: string
    title: string
    achievedDate: string | Date
    image: string | { url: string; id: string }
    imageType?: string
  }
  onDelete?: () => void
  onUpdate?: () => void
}

export default function CertificateCard({ certificate, isEdit }: CertificateCardProps) {
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [isViewModalOpen, setIsViewModalOpen] = useState(false)
  const [isHovered, setIsHovered] = useState(false)
  const [deleteCertification] = useDeleteCertificationMutation()
  // Handle image URL format (string or object)
  const imageUrl = typeof certificate.image === 'string' ? certificate.image : certificate.image?.url

  const isPdf = imageUrl?.toLowerCase().endsWith('.pdf') || certificate?.imageType === 'pdf'

  return (
    <>
      <Card
        className={cn(
          'group relative mt-3 overflow-hidden rounded-lg border border-gray-200 bg-white p-0 shadow-sm transition-all duration-200 hover:border-gray-300 hover:shadow-md',
          isHovered && 'border-gray-300 shadow-md'
        )}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        {/* Action buttons overlay */}
        <div className={`absolute right-3 bottom-3 z-10 flex items-center gap-2 transition-all duration-200`}>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-gray-200 bg-white/90 text-gray-700 shadow-sm transition-all duration-200 hover:bg-white hover:shadow-md"
            onClick={() => setIsViewModalOpen(true)}
          >
            <Eye className="h-4 w-4" />
          </motion.button>
          {isEdit && (
            <>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-gray-200 bg-white/90 text-blue-600 shadow-sm transition-all duration-200 hover:bg-white hover:shadow-md"
                onClick={() => setIsEditModalOpen(true)}
              >
                <Pencil className="h-4 w-4" />
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-gray-200 bg-white/90 text-red-500 shadow-sm transition-all duration-200 hover:bg-white hover:shadow-md"
                onClick={() => setIsDeleteDialogOpen(true)}
              >
                <Trash2 className="h-4 w-4" />
              </motion.button>
            </>
          )}
        </div>

        <CardContent className="p-3 pr-5">
          <div className="flex items-start gap-5">
            {/* Thumbnail */}
            <div className="shrink-0">
              {isPdf ? (
                <div className="flex size-24 items-center justify-center rounded-lg border border-gray-200 bg-gray-50">
                  <div className="flex flex-col items-center">
                    <div className="mb-2 rounded-lg bg-red-100 p-2">
                      <FileText className="h-6 w-6 text-red-600" />
                    </div>
                    <span className="text-xs text-gray-500">PDF</span>
                  </div>
                </div>
              ) : (
                <div className="group/thumb relative size-24 overflow-hidden rounded-lg border border-gray-200 shadow-sm transition-all duration-200 hover:border-gray-300 hover:shadow-md">
                  <Image
                    src={buildImagePath(imageUrl) || '/placeholder.svg?height=192&width=384&query=certificate'}
                    alt={certificate.title}
                    fill
                    className="object-cover transition-transform duration-300 group-hover/thumb:scale-105"
                  />
                  <div className="absolute inset-0 bg-linear-to-t from-black/10 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover/thumb:opacity-100" />
                </div>
              )}
            </div>

            {/* Content */}
            <div className="min-w-0 flex-1">
              <h3 className="mb-2 line-clamp-2 text-base leading-tight font-semibold text-gray-900">{certificate.title}</h3>
              <div className="flex items-center gap-2">
                <div className="h-1.5 w-1.5 rounded-full bg-green-500"></div>
                <p className="text-sm text-gray-600">
                  Achieved{' '}
                  {(() => {
                    let dateObj
                    if (typeof certificate.achievedDate === 'string') {
                      dateObj = new Date(certificate.achievedDate)
                    } else {
                      dateObj = certificate.achievedDate
                    }
                    try {
                      return dateObj ? format(dateObj, 'dd MMMM yyyy') : ''
                    } catch {
                      return ''
                    }
                  })()}
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* View Modal */}
      <ViewCertificateModal isOpen={isViewModalOpen} onClose={() => setIsViewModalOpen(false)} certificate={certificate} />

      {/* Edit Modal */}
      <EditCertificateModal isOpen={isEditModalOpen} onClose={() => setIsEditModalOpen(false)} certificate={certificate} />

      {/* Delete Confirmation Dialog */}
      <DeleteConfirmationDialog
        isOpen={isDeleteDialogOpen}
        heading="certificate"
        onClose={() => setIsDeleteDialogOpen(false)}
        successMassage="Certificate deleted successfully"
        errorMassage="Failed to delete Certificate"
        id={certificate.id}
        deleteMutation={deleteCertification}
        title={certificate.title}
      />
    </>
  )
}
