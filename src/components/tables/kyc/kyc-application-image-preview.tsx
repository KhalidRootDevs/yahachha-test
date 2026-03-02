import { buildImagePath } from '@/utils/buildImagePath'
import Image from 'next/image'

const KycApplicationImagePreview = ({ id, title }: { id: string; title: string }) => {
  // id==> image path of kyc documents.

  const previewImage = buildImagePath(id || '')
  return (
    <div className="space-y-2 rounded bg-gray-50 p-2">
      <h5 className="text-sm">{title}</h5>
      <div className="relative mx-auto h-72">
        <Image
          src={previewImage || '/placeholder.svg'}
          alt="KYC Preview"
          fill
          sizes="(max-width: 768px) 100vw, 400px"
          className="rounded-lg border object-contain"
          priority
        />
      </div>
    </div>
  )
}

export default KycApplicationImagePreview
