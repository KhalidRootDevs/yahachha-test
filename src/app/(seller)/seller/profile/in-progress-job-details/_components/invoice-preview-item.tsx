import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { Eye, FileText, Maximize2, X } from 'lucide-react'
import React, { useState } from 'react'
import PreviewInvoiceModal from './preview-invoice-modal'

const InvoicePreviewItem = ({ item, onRemove, showCross }: { item: any; onRemove?: (file: any) => void; showCross?: boolean }) => {
  const [isHovering, setIsHovering] = useState(false)
  const [previewOpen, setPreviewOpen] = useState(false)

  const typeInfo = {
    icon: <FileText className="h-5 w-5" />,
    color: 'bg-amber-50 text-amber-600',
    label: 'File'
  }

  const handlePreview = (e: React.MouseEvent) => {
    e.stopPropagation()
    setPreviewOpen(true)
  }

  return (
    <TooltipProvider>
      <Card
        className="group relative overflow-hidden transition-all hover:shadow-md"
        onMouseEnter={() => setIsHovering(true)}
        onMouseLeave={() => setIsHovering(false)}
      >
        <div className={`absolute top-0 left-0 h-full w-1 ${typeInfo?.color.split(' ')[0]}`}></div>
        <div className="p-3 pl-4">
          <div className="">
            <div className="relative z-20 flex items-start gap-3">
              <div className={`mt-0.5 rounded-full p-1.5 ${typeInfo?.color}`}>{typeInfo?.icon}</div>
              <div className="min-w-0 flex-1">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <Badge variant="outline" className={`${typeInfo?.color} border-0 font-normal`}>
                    {typeInfo?.label}
                  </Badge>
                  <Tooltip>
                    {showCross && (
                      <TooltipTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => {
                            onRemove && onRemove(item)
                          }}
                          className="h-7 w-7 rounded-full opacity-70 transition-opacity hover:bg-red-50 hover:text-red-500 hover:opacity-100"
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </TooltipTrigger>
                    )}
                    <TooltipContent>
                      <p>Remove item</p>
                    </TooltipContent>
                  </Tooltip>
                </div>
              </div>
            </div>
            {
              <div className="flex flex-col gap-1.5">
                {item?.content instanceof File ? (
                  <div className="item-center flex flex-col justify-center">
                    <div className="flex flex-col">
                      <span className="truncate text-sm font-medium">{item.content.name}</span>
                      <span className="text-xs text-gray-500">
                        {item.content.size / 1024 < 1024
                          ? `${(item.content.size / 1024).toFixed(1)} KB`
                          : `${(item.content.size / (1024 * 1024)).toFixed(1)} MB`}
                      </span>
                      {isHovering && (
                        <div className="absolute flex w-full items-center justify-center">
                          <Button size="sm" variant="secondary" className="opacity-90" onClick={handlePreview}>
                            <Eye className="mr-1 h-3.5 w-3.5" />
                            Preview
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="item-center flex flex-col justify-center">
                    <span className="truncate text-sm font-medium">
                      {/* {typeof item.content === 'string' ? item.content.split('/').pop() || 'File' : 'File'} */}
                      {typeof item.content === 'string' ? item.content.split('/').pop() || 'File' : 'File'}
                    </span>
                    {typeof item.content === 'string' && (
                      <div>
                        {isHovering && (
                          <div className="absolute inset-0 flex items-center justify-center">
                            <Button size="sm" variant="secondary" className="z-20 opacity-90" onClick={handlePreview}>
                              <Maximize2 className="mr-1 h-3.5 w-3.5" />
                              Preview
                            </Button>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            }
          </div>
        </div>
      </Card>

      {/* Preview Modal */}
      <PreviewInvoiceModal open={previewOpen} setOpen={setPreviewOpen} item={item} />
    </TooltipProvider>
  )
}
export default InvoicePreviewItem
