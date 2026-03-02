'use client'

import { AdminHistoryModal } from '@/app/(admin)/admin/_components/admin-history/admin-history-modal'
import AlertModal from '@/components/custom/alert-modal'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Textarea } from '@/components/ui/textarea'
import { useApproveKycMutation, useRejectKycMutation } from '@/store/features/admin-kyc/admin-kyc'
import { Eye, MoreHorizontal, ThumbsDown, ThumbsUp, UserCog } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import toast from 'react-hot-toast'
import KycApplicationModal from './kyc-application-details-modal'

interface CellActionProps {
  data: any
}

export default function CellAction({ data }: CellActionProps) {
  const router = useRouter()
  const [rejectionReason, setRejectionReason] = useState('')
  const [approveKyc] = useApproveKycMutation()
  const [rejectKyc] = useRejectKycMutation()
  const [open, setOpen] = useState(false)
  const [openDetailsModal, setOpenDetailsModal] = useState(false)
  const [actionType, setActionType] = useState<'approve' | 'reject' | null>(null)
  const [loading, setLoading] = useState(false)
  const [isModalOpen, setIsModalOpen] = useState(false)

  const handleConfirmAction = async () => {
    if (!actionType) return

    try {
      setLoading(true)

      if (actionType === 'approve') {
        const res = await approveKyc(`${data?.buyerId ? 'buyer' : 'seller'}/${data?.id}`)

        if (res?.data) {
          toast.success('KYC Verification Approved Successfully!')
        } else if (res?.error) {
          toast.error((res as any)?.error?.data?.message || 'Action failed. Please try again.')
        }
        setOpen(false)
        setActionType(null)
      } else if (actionType === 'reject') {
        if (!rejectionReason.trim()) {
          toast.error('Rejection reason is required!')
          return
        }

        const res = await rejectKyc({
          role: data?.buyerId ? 'buyer' : 'seller',
          id: data?.id,
          reject_reason: rejectionReason.trim()
        })

        if (res?.data) {
          toast.success('KYC Verification Rejected!')
          setOpen(false)
          setActionType(null)
          setRejectionReason('')
        } else if (res?.error) {
          toast.error((res as any)?.error?.data?.message || 'Action failed. Please try again.')
        }
      }
    } catch (error: any) {
      toast.error(error.message || 'Action failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className="h-8 w-8 p-0 hover:bg-gray-200">
            <span className="sr-only">Open menu</span>
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>

        <DropdownMenuContent align="end" className="w-48">
          <DropdownMenuLabel className="text-muted-foreground text-center">Actions</DropdownMenuLabel>

          <div className="space-y-1.5 px-2 pb-2">
            {/* View */}
            <DropdownMenuItem
              onClick={() => setOpenDetailsModal(true)}
              className="bg-muted hover:bg-accent hover:text-primary cursor-pointer gap-2 rounded-md text-white transition-colors"
            >
              <Eye className="h-4 w-4 text-white" />
              View Details
            </DropdownMenuItem>
            {data?.applicationStatus !== 'approved' && data?.applicationStatus !== 'rejected' && (
              <div className="space-y-1.5">
                {/* Approve */}
                <DropdownMenuItem
                  onClick={() => {
                    setActionType('approve')
                    setOpen(true)
                  }}
                  className="cursor-pointer gap-2 rounded-md bg-green-50 text-green-700 transition-colors hover:bg-green-100 hover:text-green-800"
                >
                  <ThumbsUp className="h-4 w-4" />
                  Approve
                </DropdownMenuItem>

                {/* Reject */}
                <DropdownMenuItem
                  onClick={() => {
                    setActionType('reject')
                    setOpen(true)
                  }}
                  className="cursor-pointer gap-2 rounded-md bg-red-50 text-red-700 transition-colors hover:bg-red-100 hover:text-red-800"
                >
                  <ThumbsDown className="h-4 w-4" />
                  Reject
                </DropdownMenuItem>
              </div>
            )}
            {data?.admin_history.length > 0 && (
              <DropdownMenuItem key="payment" onClick={() => setIsModalOpen(true)}>
                <UserCog className="mr-2 h-4 w-4" />
                Admin History
              </DropdownMenuItem>
            )}
          </div>
        </DropdownMenuContent>
      </DropdownMenu>

      <AlertModal
        isOpen={open}
        onClose={() => setOpen(false)}
        onConfirm={handleConfirmAction}
        loading={loading}
        variant={actionType !== 'reject' ? 'default' : 'destructive'}
        isDisabled={actionType === 'reject' && !rejectionReason.trim()}
        title={actionType === 'approve' ? 'Approve Kyc Verification' : 'Reject Kyc Verification'}
        confirmLabel={actionType === 'approve' ? 'Confirm Approve' : 'Confirm Reject'}
        cancelLabel="Cancel"
        description={
          <Card className="border-0 shadow-none">
            <CardContent className="space-y-4 p-0 text-sm">
              {actionType === 'approve' ? (
                <>
                  <p className="font-medium text-green-600">Are you sure you want to approve KYC Verification ?</p>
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

      {/* details modal */}
      <KycApplicationModal
        setActionType={setActionType}
        setOpen={setOpen}
        data={data}
        isOpen={openDetailsModal}
        onClose={setOpenDetailsModal}
      />

      {/* admin history shwo */}
      <AdminHistoryModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} adminHistory={data?.admin_history} />
    </>
  )
}
