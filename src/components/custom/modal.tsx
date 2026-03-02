import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { cn } from '@/lib/utils'
import { ReactNode } from 'react'

type Props = {
  isOpen: boolean
  onClose: () => void
  header: string
  children: ReactNode
  contentClass?: string
  hideCloseBtn?: boolean
}

export default function Modal({ isOpen, onClose, header, children, contentClass, hideCloseBtn }: Props) {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className={cn('', contentClass)} hideCloseBtn={hideCloseBtn}>
        <DialogHeader>
          <DialogTitle className="text-primary max-w-md wrap-break-word">{header}</DialogTitle>
        </DialogHeader>
        {children}
      </DialogContent>
    </Dialog>
  )
}
