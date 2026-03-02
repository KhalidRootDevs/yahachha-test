import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  useGetSubmittedDocumentQuery,
  useLazyGetContractDocumentPdfQuery,
  useSubmitVatDocumentMutation
} from '@/store/features/contract/contractApi'
import { ContentItem } from '@/types'
import { CheckCircle, CheckCircle2, Clock, Eye, FileText, Lock, Upload, XCircle } from 'lucide-react'
import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import AddInvoiceModal from './add-invoice-modal'
import InvoicePreviewItem from './invoice-preview-item'
import PreviewInvoiceModal from './preview-invoice-modal'
import { buildImagePath } from '@/utils/buildImagePath'

const getStatusBadge = (status: string) => {
  switch (status) {
    case 'approved':
      return (
        <Badge className="bg-green-100 text-green-800 hover:bg-green-100">
          <CheckCircle className="mr-1 h-3 w-3" />
          Approved
        </Badge>
      )
    case 'pending':
      return (
        <Badge className="bg-yellow-100 text-yellow-800 hover:bg-yellow-100">
          <Clock className="mr-1 h-3 w-3" />
          Pending
        </Badge>
      )
    case 'rejected':
      return (
        <Badge className="bg-red-100 text-red-800 hover:bg-red-100">
          <XCircle className="mr-1 h-3 w-3" />
          Rejected
        </Badge>
      )
    default:
      return <Badge variant="secondary">{status}</Badge>
  }
}

const MilestoneVatUploadContainer = ({ hasBuyerReleased, milestoneId, sellerId, status, reason }: any) => {
  const { data: submittedDocumentData } = useGetSubmittedDocumentQuery({ type: 'milestone', id: milestoneId, sellerId })

  const shouldShowUploadButton = status === 'rejected' || !submittedDocumentData
  const [fetchPdf, { data: uploadedPdfUrl }] = useLazyGetContractDocumentPdfQuery()
  const [submitVatDocument, { isLoading }] = useSubmitVatDocumentMutation()

  //   states=>
  const [document, setDocument] = useState<ContentItem | null>(null)
  const [newDocumentForRejected, setNewDocumentForRejected] = useState<ContentItem | null>(null)
  const [isPreviewOpen, setIsPreviewOpen] = useState(false)
  const [fileModalOpen, setFileModalOpen] = useState(false)

  //   useEffects=>
  // Initialize local document if seller already submitted
  useEffect(() => {
    if (submittedDocumentData) {
      setDocument({
        id: submittedDocumentData.id,
        type: 'file',
        content: submittedDocumentData.document
      })
      fetchPdf({ type: 'milestone', id: milestoneId })
    }
  }, [submittedDocumentData, milestoneId, fetchPdf])

  useEffect(() => {
    if (isPreviewOpen) {
      fetchPdf({ type: 'milestone', id: milestoneId }) // ⬅️ call API every time modal opens
    }
  }, [isPreviewOpen, milestoneId, fetchPdf])

  // Replace placeholder with signed URL when ready
  useEffect(() => {
    if (uploadedPdfUrl?.url) {
      setDocument(prev => (prev ? { ...prev, content: buildImagePath(uploadedPdfUrl.url) } : null))
    }
  }, [uploadedPdfUrl])

  // handlers=>
  const handleUpload = async () => {
    const docToUpload = status === 'rejected' ? newDocumentForRejected : document

    if (!docToUpload || !(docToUpload.content instanceof File)) {
      toast.error('Please select a valid file.')
      return
    }

    try {
      const formData = new FormData()
      formData.append('vat_doc', docToUpload.content)

      const res = await submitVatDocument({ type: 'milestone', id: milestoneId, formData })

      if ('data' in res) {
        toast.success('Document uploaded successfully!')
        setNewDocumentForRejected(null) // Clear the rejected document state
        fetchPdf({ type: 'milestone', id: milestoneId }) // refresh with signed url
      } else {
        toast.error('Failed to upload document.')
      }
    } catch (error: any) {
      console.error(error)
      const message = error?.data?.message || error?.message || 'Something went wrong!'
      toast.error(message)
    }
  }

  const handleRemoveDocument = () => {
    if (status === 'rejected') {
      setNewDocumentForRejected(null)
    } else {
      setDocument(null)
    }
  }
  const handleButtonClick = () => {
    const currentDoc = status === 'rejected' ? newDocumentForRejected : document

    if (!currentDoc) {
      setFileModalOpen(true)
    } else {
      handleUpload()
    }
  }

  // Determine button text
  const getButtonText = () => {
    const currentDoc = status === 'rejected' ? newDocumentForRejected : document
    return !currentDoc ? 'Add Document' : 'Upload Document'
  }

  const handleAddFile = (file: File) => {
    const newDoc = {
      id: `file-${Date.now()}`,
      type: 'file' as const,
      content: file
    }

    if (status === 'rejected') {
      // For rejected status, save to separate state
      setNewDocumentForRejected(newDoc)
    } else {
      // Normal flow
      setDocument(newDoc)
    }
  }
  return (
    <div>
      {hasBuyerReleased ? (
        <section className="mt-6 rounded-2xl border bg-white p-6 shadow-sm">
          <div className="flex w-full justify-between pb-2">
            <h2 className="mb-3 flex items-center gap-2 text-lg font-semibold text-gray-700">
              <FileText className="text-primary size-5" />
              VAT Invoice Requirement
            </h2>

            <div>{status && getStatusBadge(status)}</div>
          </div>
          {!status && (
            <p className="mb-5 text-sm text-gray-600">
              The buyer has requested a VAT invoice for this contract. You must upload a valid invoice to ensure your payment is processed.
            </p>
          )}

          {/* Document Area */}
          <div>
            <div className="flex flex-col justify-center">
              {/* Local draft before upload - Normal flow */}
              {status !== 'rejected' && document && !uploadedPdfUrl?.url && (
                <InvoicePreviewItem showCross={!submittedDocumentData} item={document} onRemove={handleRemoveDocument} />
              )}

              {/* New document selected for rejected status */}
              {status === 'rejected' && newDocumentForRejected && (
                <InvoicePreviewItem showCross={true} item={newDocumentForRejected} onRemove={handleRemoveDocument} />
              )}

              {/* Empty state */}
              {!document && !uploadedPdfUrl?.url && !newDocumentForRejected && (
                <span className="text-center text-sm text-gray-500">No VAT invoice uploaded yet.</span>
              )}

              {/* Submitted & uploaded - Show when not rejected or when no new document is selected for rejected status */}
              {uploadedPdfUrl?.url && (status !== 'rejected' || !newDocumentForRejected) && (
                <div
                  className={`rounded-xl border ${status == 'approved' ? 'border-green-200 bg-green-50' : status == 'rejected' ? 'border-red-200 bg-red-50' : 'bg-gray-50'} p-5`}
                >
                  <div className="flex items-center gap-2">
                    {status == 'rejected' ? (
                      <XCircle className="size-5 text-red-500" />
                    ) : status == 'approved' ? (
                      <CheckCircle2 className="h-5 w-5 text-green-600" />
                    ) : (
                      <Clock className="size-5 text-yellow-500" />
                    )}

                    <h3
                      className={`text-base font-semibold ${status == 'rejected' ? 'text-red-600' : status == 'approved' ? 'text-green-800' : 'text-gray-900'}`}
                    >
                      {status == 'pending' ? 'Submission Pending' : status == 'rejected' ? 'Submission Rejected' : 'Submission Accepted'}
                    </h3>
                  </div>

                  <p
                    className={`mt-2 text-sm ${status == 'rejected' ? 'text-red-700' : status == 'approved' ? 'text-green-700' : 'text-gray-900'}`}
                  >
                    {status == 'pending'
                      ? " Your VAT invoice has been uploaded successfully. Our team will review it shortly, and you will be notified once it's approved."
                      : status == 'rejected'
                        ? 'Your VAT invoice has been rejected. Please review the feedback and resubmit with corrections.'
                        : ' Your VAT invoice has been approved successfully.'}
                  </p>

                  {/* Reject Reason */}
                  {status === 'rejected' && reason && (
                    <div className="mt-3 border-l-4 border-red-200 bg-red-50 py-2 pl-3">
                      <p className="text-sm font-medium text-red-700">Rejection Reason :</p>
                      <p className="mt-1 text-sm text-red-600">{reason}</p>
                    </div>
                  )}

                  {status == 'pending' && (
                    <div className="mt-4 flex items-center gap-2 rounded-lg bg-yellow-50 px-4 py-3 text-yellow-800">
                      <Clock className="h-5 w-5 shrink-0" />
                      <span className="text-sm">Please wait while the admin reviews and approves your document.</span>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="mt-2">
            {/* Preview Button */}
            {uploadedPdfUrl?.url && (status !== 'rejected' || !newDocumentForRejected) && (
              <div className="mb-2 flex w-full justify-end">
                <Button
                  size="sm"
                  variant="outline"
                  className={`mt-4 ${status == 'approved' ? 'w-fit' : 'w-full'} py-5`}
                  onClick={() => setIsPreviewOpen(true)}
                >
                  <Eye className="mr-1 size-4 md:size-5" />
                  Preview Document
                </Button>
              </div>
            )}

            {/* Upload Button */}
            {shouldShowUploadButton && (
              <Button
                onClick={handleButtonClick}
                isLoading={isLoading}
                disabled={isLoading}
                className="w-full rounded-lg text-sm font-medium text-white shadow hover:bg-blue-600"
              >
                <span className="flex items-center gap-2">
                  <Upload className="size-4 md:size-5" /> {getButtonText()}
                </span>
              </Button>
            )}
          </div>
        </section>
      ) : (
        <section className="mt-6 rounded-2xl border bg-white p-6 shadow-sm">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-100">
              <Lock className="h-5 w-5 text-gray-600" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-gray-900">Payment Not Released</h2>
              <p className="mt-1 text-sm text-gray-600">
                Payment has not yet been released. You can upload your VAT invoice once payment is received.
              </p>
            </div>
          </div>
        </section>
      )}

      {/* Modals */}
      <AddInvoiceModal isOpen={fileModalOpen} onClose={() => setFileModalOpen(false)} onAdd={handleAddFile} />

      {uploadedPdfUrl?.url && <PreviewInvoiceModal open={isPreviewOpen} setOpen={setIsPreviewOpen} item={document} />}
    </div>
  )
}

export default MilestoneVatUploadContainer
