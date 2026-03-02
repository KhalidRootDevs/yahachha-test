'use client'

import { Album } from 'lucide-react'
import CertificateCard from './certificate-card'
import CreateCertificateButton from './create-certificate-button'

export default function CertificatesList({ certificates, isEdit }: any) {
  // Refetch certificates when refreshKey changes

  return (
    <div className="mt-5 space-y-6 border-t py-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center justify-between">
          <h3 className="mb-2 flex items-center gap-2 text-sm font-medium text-gray-800 md:text-xl">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-linear-to-r from-[#02958A] to-[#96DDA5]">
              <Album className="h-4 w-4 text-white" />
            </div>
            Certificates
          </h3>
        </div>
        <CreateCertificateButton certificates={certificates} isEdit={isEdit} />
      </div>

      {certificates && certificates.length > 0 ? (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
          {certificates.map((certificate: any) => (
            <CertificateCard isEdit={isEdit} key={certificate.id} certificate={certificate} />
          ))}
        </div>
      ) : (
        <div className="rounded-lg bg-gray-50 py-12 text-center">
          {isEdit ? (
            <div className="flex flex-col items-center justify-center">
              <p className="text-muted-foreground mb-4">You haven't added any certificates yet.</p>
            </div>
          ) : (
            <p className="text-muted-foreground">No certificates available to display.</p>
          )}
        </div>
      )}
    </div>
  )
}
