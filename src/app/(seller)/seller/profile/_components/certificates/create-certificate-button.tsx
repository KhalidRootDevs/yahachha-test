'use client'

import { CirclePlus } from 'lucide-react'
import { useState } from 'react'
import toast from 'react-hot-toast'
import EditCertificateModal from './edit-certificate-modal'

interface CreateCertificateButtonProps {
  onSuccess?: () => void
  isEdit: boolean
  certificates: any
}

export default function CreateCertificateButton({ onSuccess, isEdit = false, certificates }: CreateCertificateButtonProps) {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const handleModal = () => {
    if (certificates.length < 5) {
      setIsModalOpen(true)
    } else {
      toast.error('You cannot add more than five certificates.')
    }
  }

  return (
    <>
      {isEdit && (
        <div onClick={handleModal} className="flex items-center gap-2">
          <CirclePlus className="text-primary h-5 w-5 cursor-pointer" />
        </div>
      )}

      <EditCertificateModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        isCreate={true}
        onSuccess={() => {
          setIsModalOpen(false)
          if (onSuccess) onSuccess()
        }}
      />
    </>
  )
}
