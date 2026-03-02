'use client'
import PreviewInvoiceModal from '@/app/(seller)/seller/profile/in-progress-job-details/_components/preview-invoice-modal'
import { Button } from '@/components/ui/button'
import { useLazyGetContractDocumentPdfQuery } from '@/store/features/contract/contractApi'
import { buildImagePath } from '@/utils/buildImagePath'
import { Download, Eye, FileText, Info } from 'lucide-react'
import { useEffect, useState } from 'react'

const SellerVatDocuments = ({ id, vatDocAdminApproval, paymentType }: any) => {
  const [isPreviewOpen, setIsPreviewOpen] = useState(false)
  const [isDownloading, setIsDownloading] = useState(false)

  const [trigger, { data, isError }] = useLazyGetContractDocumentPdfQuery()

  useEffect(() => {
    if (isPreviewOpen) {
      trigger({ type: paymentType === 'projectBased' ? 'contract' : 'milestone', id }) // fetch when opening
    }
  }, [isPreviewOpen, id, trigger])

  const uploadedPdfFile = {
    id: '123312',
    type: 'file',
    content: buildImagePath(data?.url)
  }

  // handle download
  const handleDownloadPdf = async () => {
    setIsDownloading(true)

    try {
      // First, call the API to get the PDF URL
      const response = await trigger({ type: paymentType === 'projectBased' ? 'contract' : 'milestone', id }).unwrap()
      const fullUrl = buildImagePath(response.url)
      if (!response?.url) {
        throw new Error('No PDF URL received from API')
      }

      // Fetch the PDF file using the URL from API response
      const pdfResponse = await fetch(fullUrl)

      if (!pdfResponse.ok) {
        throw new Error('Failed to download file')
      }

      // Create blob from response
      const blob = await pdfResponse.blob()

      // Create download URL
      const downloadUrl = window.URL.createObjectURL(blob)

      // Create temporary anchor element and trigger download
      const link = document.createElement('a')
      link.href = downloadUrl
      link.download = `VAT-Invoice-${id}.pdf` // You can customize the filename
      document.body.appendChild(link)
      link.click()

      // Cleanup
      document.body.removeChild(link)
      window.URL.revokeObjectURL(downloadUrl)
    } catch (error) {
      console.error('Download failed:', error)
      // You might want to show a toast notification here
      alert('Failed to download file. Please try again.')
    } finally {
      setIsDownloading(false)
    }
  }

  return (
    <>
      <div className="rounded-lg border bg-white p-6 shadow-sm transition-all duration-300 group-hover:bg-gray-50">
        <h2 className="flex items-center gap-2 text-lg font-semibold text-gray-700">
          <FileText className="text-primary size-5" />
          VAT Invoice
        </h2>

        <div className="mt-3">
          {uploadedPdfFile && vatDocAdminApproval == 'approved' ? (
            <div className="flex flex-col gap-3">
              <p className="text-gray-700">The seller has uploaded the VAT invoice . You can preview it below:</p>

              <div className="flex w-full items-center justify-end gap-2">
                <Button size="sm" className="w-34 py-2 md:py-4!" onClick={() => setIsPreviewOpen(true)}>
                  <Eye className="mr-1 size-4" />
                  Preview
                </Button>
                <Button size="sm" variant="outline" className="w-34 py-2 md:py-4!" onClick={handleDownloadPdf} disabled={isDownloading}>
                  {isDownloading ? (
                    <>Downloading...</>
                  ) : (
                    <>
                      <Download className="mr-1 size-4" />
                      Download
                    </>
                  )}
                </Button>
              </div>
            </div>
          ) : (
            <div className="text-center text-gray-600">
              <div className="flex w-full flex-col items-center justify-center gap-2 text-gray-600">
                <Info className="size-6 text-gray-600" />
                <p>The seller has not uploaded any VAT documents yet.</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Preview Modal */}
      {!isError && <PreviewInvoiceModal open={isPreviewOpen} setOpen={setIsPreviewOpen} item={uploadedPdfFile} />}
    </>
  )
}

export default SellerVatDocuments
