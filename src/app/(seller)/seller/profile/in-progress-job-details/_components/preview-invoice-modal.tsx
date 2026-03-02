import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { FileText } from 'lucide-react'

interface IProps {
  open: boolean
  setOpen: any
  item: any
}

const PreviewInvoiceModal = ({ open, setOpen, item }: IProps) => {
  const typeInfo = {
    icon: <FileText className="h-5 w-5" />,
    color: 'bg-amber-50 text-amber-600',
    label: 'File'
  }
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="sm:max-w-4xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <span className={`rounded-full p-1 ${typeInfo?.color}`}>{typeInfo?.icon}</span>
            File Preview
          </DialogTitle>
        </DialogHeader>

        <div className="mt-2">
          {item?.type === 'file' && item?.content instanceof File ? (
            <iframe src={URL.createObjectURL(item?.content)} title="File Preview" className="h-96 w-full rounded-md border"></iframe>
          ) : typeof item?.content === 'string' ? (
            <iframe src={item?.content} title="File Preview" className="h-96 w-full rounded-md border"></iframe>
          ) : (
            <p className="text-sm text-gray-500">Preview not available</p>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}

export default PreviewInvoiceModal
