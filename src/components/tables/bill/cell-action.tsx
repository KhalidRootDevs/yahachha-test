'use client'

import { AdminHistoryModal } from '@/app/(admin)/admin/_components/admin-history/admin-history-modal'
import InvoicePreviewModal from '@/app/(admin)/admin/bill/components/invoice-preview-modal'
import { checkAccess } from '@/app/(admin)/permission/permission'
import AlertModal from '@/components/custom/alert-modal'
import { Icons } from '@/components/custom/icons'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Textarea } from '@/components/ui/textarea'
import { useUpdateBillMutation, useVatInvoiceActionMutation } from '@/store/features/bill/billApi'
import { Eye, MoreHorizontal, UserCog } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import toast from 'react-hot-toast'

interface CellActionProps {
  data: any
  onUpdate?: (id: string, updatedData: { released: boolean }) => Promise<void>
}

export default function CellAction({ data, onUpdate }: CellActionProps) {
  const router = useRouter()
  const [updateBill, { isLoading }] = useUpdateBillMutation()
  const [open, setOpen] = useState(false)
  const [openVatInvoiceModal, setOpenVatInvoiceModal] = useState(false)
  const [loading, setLoading] = useState(false)
  const [contractId, setContractId] = useState(null)

  const handleReleaseEscrow = async () => {
    try {
      setLoading(true)

      const res = await updateBill({ id: data?.id, data: { released: true } }).unwrap()
      if (res) {
        toast.success('Escrow funds released successfully.')
        router.refresh()
      }
    } catch (err: any) {
      let errorMessage = 'Something went wrong while releasing funds.'

      if (err?.data?.message) {
        errorMessage = err.data.message
      } else if (err?.message) {
        errorMessage = err.message
      }

      toast.error(errorMessage)
      console.error('Release Escrow Error:', err)
    } finally {
      setLoading(false)
      setOpen(false)
    }
  }

  const formatCurrency = (amount: string | number) => {
    const numAmount = Number(amount)
    return `NPR ${(numAmount / 100).toFixed(2)}`
  }
  // ============permission===edit=delete===========
  const releasePermission = checkAccess('Payment (Bill)', 'release').status
  // ============permission===edit=delete===========

  // vat invoice==>
  const [rejectionReason, setRejectionReason] = useState('')
  const [openInvoiceActionModal, setOpenInvoiceActionModal] = useState(false)
  const [actionType, setActionType] = useState<'approve' | 'reject' | null>(null)
  const [updateVatAction] = useVatInvoiceActionMutation()
  const [isModalOpen, setIsModalOpen] = useState(false)

  const handleConfirmAction = async () => {
    try {
      if (actionType == 'approve') {
        const payloads = {
          type: data?.contractId ? 'contract' : 'milestone',
          id: data?.contractId ? data?.contractId : data?.milestoneId,
          payload: {
            status: 'approved'
          }
        }

        const res = await updateVatAction(payloads).unwrap()
        if (res) {
          toast.success('Vat invoice Approved successfully')
          setOpenInvoiceActionModal(false)
        }
      } else if (actionType == 'reject') {
        if (rejectionReason.length == 0) return toast.error('Rejection reason is required!')
        const payloads = {
          type: data?.contractId ? 'contract' : 'milestone',
          id: data?.contractId ? data?.contractId : data?.milestoneId,
          payload: {
            status: 'rejected',
            reason: rejectionReason
          }
        }
        const res = await updateVatAction(payloads)
        if (res) {
          setRejectionReason('')
          toast.success('Vat invoice rejected successfully')
          setOpenInvoiceActionModal(false)
        }
      }
    } catch (error: any) {
      toast.error('Failed to update action')
    }
  }

  return (
    <>
      {releasePermission && (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="h-8 w-8 p-0 hover:bg-gray-200">
              <span className="sr-only">Open menu</span>
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            <DropdownMenuLabel>Escrow Actions</DropdownMenuLabel>

            {!data.released && !data.apprByBuyer ? (
              <div>
                <DropdownMenuItem onClick={() => setOpen(true)} className="cursor-pointer text-red-600 focus:bg-red-50 focus:text-red-600">
                  <Icons.cash className="mr-2 h-4 w-4" />
                  Force Release Funds
                </DropdownMenuItem>
                {/* <Link href={`/chat/${data.buyerId || ''}`}>
                  <DropdownMenuItem className="text-primary cursor-pointer focus:bg-red-50 focus:text-red-600">
                    <MessageSquareText className="mr-2 h-4 w-4" />
                    Send massage to Buyer
                  </DropdownMenuItem>
                </Link> */}
              </div>
            ) : (
              <>
                <DropdownMenuItem
                  onClick={() => setOpen(true)}
                  className={`mt-1 cursor-pointer text-green-600 focus:bg-green-50 focus:text-green-600`}
                  // disabled={
                  //   (data?.contract?.vatRequired || data?.milestone?.vatRequired) &&
                  //   (data?.contract?.seller_vat?.status != 'approved' || data?.milestone?.seller_vat?.status != 'approved')
                  // }
                  disabled={
                    (data?.contractId && data?.contract?.vatRequired && data?.contract?.seller_vat?.status !== 'approved') ||
                    (data?.milestoneId && data?.milestone?.vatRequired && data?.milestone?.seller_vat?.status !== 'approved')
                  }
                >
                  {!data.released ? (
                    <div className="flex items-center gap-2">
                      <Icons.cash className="mr-2 h-4 w-4" />
                      Release Funds
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <Eye className="h-4 w-4" />
                      View Details
                    </div>
                  )}
                </DropdownMenuItem>
                {(data?.contract?.vatRequired || data?.milestone?.vatRequired) && (
                  <DropdownMenuItem
                    onClick={() => {
                      setOpenVatInvoiceModal(true)
                      setContractId(data?.milestoneId ? data?.milestoneId : data?.contractId)
                    }}
                    className="bg-muted hover:bg-accent hover:text-primary cursor-pointer gap-2 rounded-md text-white transition-colors"
                  >
                    <Eye className="h-4 w-4 text-white" />
                    View Invoice Details
                  </DropdownMenuItem>
                )}
                {data?.admin_history.length > 0 && (
                  <DropdownMenuItem className="mt-1" key="payment" onClick={() => setIsModalOpen(true)}>
                    <UserCog className="mr-2 h-4 w-4" />
                    View Admin History
                  </DropdownMenuItem>
                )}
              </>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      )}

      <AlertModal
        variant="default"
        isOpen={open}
        onClose={() => setOpen(false)}
        onConfirm={handleReleaseEscrow}
        loading={loading || isLoading}
        title="Release Escrow Funds"
        description={
          <Card className="border-0 shadow-none">
            <CardHeader className="p-0 pb-3">
              <CardTitle className="text-lg">Transaction Details</CardTitle>
              <CardDescription>{data.released ? '' : 'Please review the transaction details before releasing funds'}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 p-0">
              <div className="grid grid-cols-2 gap-2 text-sm">
                <div className="font-medium">Transaction ID:</div>
                <div className="font-mono">{data.trxId}</div>

                <div className="font-medium">Project:</div>
                <div className="truncate">{data.milestone?.contract?.project?.title || data.contract?.project?.title || 'N/A'}</div>

                <div className="font-medium">Amount:</div>
                <div className="font-semibold text-green-600">{formatCurrency(data.amount)}</div>

                <div className="font-medium">Buyer:</div>
                <div>{data.buyer?.user?.name || 'N/A'}</div>

                <div className="font-medium">Seller:</div>
                <div>{data.seller?.user?.name || 'N/A'}</div>

                <div className="font-medium">Payment Status:</div>
                <div>
                  <Badge
                    variant="outline"
                    className={
                      data.paymentStatus === 'completed'
                        ? 'border-green-200 bg-green-100 text-green-800'
                        : 'border-yellow-200 bg-yellow-100 text-yellow-800'
                    }
                  >
                    {data.paymentStatus?.charAt?.(0).toUpperCase() + data.paymentStatus.slice(1)}
                  </Badge>
                </div>
              </div>

              {!data.released && (
                <div className="pt-4">
                  <div className="font-medium text-amber-600 dark:text-amber-400">
                    Are you sure you want to release {formatCurrency(data.amount)} to {data.seller?.user?.name || 'the seller'}?
                  </div>
                  <p className="text-muted-foreground mt-1 text-sm">
                    This action cannot be undone. The funds will be transferred to the seller's account.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        }
        confirmLabel="Confirm Release"
        cancelLabel="Cancel"
        disableAlertModalFooter={data.released}
      />

      <AlertModal
        isOpen={openInvoiceActionModal}
        onClose={() => setOpenInvoiceActionModal(false)}
        onConfirm={handleConfirmAction}
        loading={loading}
        variant={actionType !== 'reject' ? 'default' : 'destructive'}
        isDisabled={actionType === 'reject' && !rejectionReason.trim()}
        title={actionType === 'approve' ? 'Approve Vat Invoice Verification' : 'Reject Vat Invoice Verification'}
        confirmLabel={actionType === 'approve' ? 'Confirm Approve' : 'Confirm Reject'}
        cancelLabel="Cancel"
        description={
          <Card className="border-0 shadow-none">
            <CardContent className="space-y-4 p-0 text-sm">
              {actionType === 'approve' ? (
                <>
                  <div className="font-medium text-green-600">Are you sure you want to approve this user VAT Invoice?</div>
                  <p className="text-muted-foreground text-sm">This action cannot be undone.</p>
                </>
              ) : (
                <>
                  <p className="font-medium text-red-600">Please provide a reason for rejection:</p>

                  <Textarea
                    rows={4}
                    placeholder="e.g. Document does not match profile details"
                    className="w-full resize-none"
                    value={rejectionReason}
                    onChange={e => setRejectionReason(e.target.value)}
                  />

                  <p className="text-muted-foreground text-sm">
                    This action cannot be undone. The applicant will be notified with your reason.
                  </p>
                </>
              )}
            </CardContent>
          </Card>
        }
      />

      <InvoicePreviewModal
        setActionType={setActionType}
        open={openVatInvoiceModal}
        id={contractId}
        setContractId={setContractId}
        setOpen={setOpenVatInvoiceModal}
        projectType={data?.contract?.paymentType}
        status={(data?.contractId && data?.contract?.seller_vat?.status) || (data?.milestoneId && data?.milestone?.seller_vat?.status)}
        reason={(data?.contractId && data?.contract?.seller_vat?.reason) || (data?.milestoneId && data?.milestone?.seller_vat?.reason)}
        setOpenInvoiceActionModal={setOpenInvoiceActionModal}
        hideActionButtons={
          (data?.milestoneId &&
            (data?.milestone?.seller_vat?.status === 'approved' || data?.milestone?.seller_vat?.status === 'rejected')) ||
          (data?.contractId && (data?.contract?.seller_vat?.status === 'approved' || data?.contract?.seller_vat?.status === 'rejected'))
        }
      />

      {/* admin history shwo */}
      <AdminHistoryModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} adminHistory={data?.admin_history} />
    </>
  )
}
