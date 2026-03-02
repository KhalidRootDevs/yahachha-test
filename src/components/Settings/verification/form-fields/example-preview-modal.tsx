import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import Image from 'next/image'

const ExamplePreviewModal = ({ open, onClose, imageUrl }: { open: boolean; onClose: () => void; imageUrl?: string }) => {
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="rounded-2xl p-6 sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold">Example File</DialogTitle>
        </DialogHeader>

        {/* Static Example Image with Blur Placeholder */}
        <div className="mt-4">
          <Image
            src={imageUrl || '/images/example-nid.png'}
            alt="Example"
            width={400}
            height={300}
            className="h-auto w-full rounded-md object-contain"
            placeholder="blur"
            blurDataURL="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAAEklEQVR42mP8z/D/PwAI/wP+Eq0ebQAAAABJRU5ErkJggg=="
          />
        </div>
      </DialogContent>
    </Dialog>
  )
}

export default ExamplePreviewModal
