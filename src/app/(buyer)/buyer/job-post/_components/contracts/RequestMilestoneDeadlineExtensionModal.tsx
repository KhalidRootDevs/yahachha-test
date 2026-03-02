import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { useAcceptDeadlineRequestMutation, useDeclineDeadlineRequestMutation } from '@/store/features/contract/contractApi'
import { DeadlineExtension } from '@/types'
import { format } from 'date-fns'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'
import toast from 'react-hot-toast'

interface RequestMilestoneDeadlineExtensionModalProps {
  open: boolean
  setOpen: (open: boolean) => void
  data?: DeadlineExtension
  projectTitle: string
  status: string
}

export default function RequestMilestoneDeadlineExtensionModal({
  open,
  setOpen,
  data,
  projectTitle,
  status
}: RequestMilestoneDeadlineExtensionModalProps) {
  const [acceptDeadlineRequest, { isLoading: isAccepting }] = useAcceptDeadlineRequestMutation()
  const [declineDeadlineRequest, { isLoading: isDeclining }] = useDeclineDeadlineRequestMutation()
  const router = useRouter()

  const handleAction = async (actionStatus: 'approved' | 'rejected') => {
    if (!data?.id) return

    try {
      if (actionStatus === 'approved') {
        await acceptDeadlineRequest(data.id).unwrap()
      } else {
        await declineDeadlineRequest(data.id).unwrap()
      }
      toast.success(`Request ${actionStatus === 'approved' ? 'accepted' : 'rejected'} successfully`)
      setOpen(false)
      router.refresh()
    } catch (error: any) {
      toast.error(error?.data?.message || 'Something went wrong')
    }
  }

  // Close modal if no data is present
  useEffect(() => {
    if (open && !data) {
      setOpen(false)
    }
  }, [open, data, setOpen])

  if (!data) return null

  // Assuming data.new_deadline contains the milestone info as per the type definition and plan
  // If not, we might need to look it up from a milestones list prop, but for now relying on the data object.
  // The plan mentioned "DeadlineExtension" has "new_deadline: DeadlineExtensionItem[]" and "DeadlineExtensionItem" has "milestone: Milestone | null"

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="max-w-2xl gap-0 overflow-hidden p-2">
        <DialogHeader className="flex flex-row items-center justify-between space-y-0 border-b-0 p-4 pb-2">
          <DialogTitle className="text-xl font-bold text-[#003B5C]">Request Deadline Extension</DialogTitle>
        </DialogHeader>

        <div className="space-y-6 p-4">
          {/* Project Summary Card */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-gray-700">Project Summery Card</h3>
            <div className="space-y-2 rounded-lg border bg-white p-4">
              <div className="flex gap-2 text-sm">
                <span className="min-w-[120px] text-gray-600">Project Name :</span>
                <span className="font-medium text-gray-900">{projectTitle}</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <span className="min-w-[120px] text-gray-600">Status :</span>
                <Badge variant="secondary" className="bg-[#325EFC]">
                  In progress
                </Badge>
              </div>
            </div>
          </div>

          {/* Request Summary */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-gray-700">Request Summery</h3>

            <div className="rounded-lg border bg-white p-4">
              <p className="mb-1 text-sm text-gray-600">Extension Request Reason-</p>
              <p className="text-sm text-gray-900">{data.reason}</p>
            </div>

            {/* Milestones Table */}
            <div className="overflow-hidden rounded-lg border bg-white">
              <table className="w-full text-left text-sm">
                <thead className="bg-gray-50 text-gray-600">
                  <tr>
                    <th className="px-4 py-2 font-medium">Milestones Name</th>
                    <th className="px-4 py-2 font-medium">Previous Deadline</th>
                    <th className="px-4 py-2 font-medium">New Deadline</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {data.new_deadline?.map((item, index) => (
                    <tr key={item.id || index}>
                      <td className="px-4 py-2 font-medium text-gray-900">{item.milestone?.title || `Milestone ${index + 1}`}</td>
                      <td className="px-4 py-2 text-gray-600">
                        {item.milestone?.date ? format(new Date(item.milestone.date.replace('Z', '')), 'dd MMM, yyyy') : 'N/A'}
                      </td>
                      <td className="px-4 py-2 font-bold text-gray-900">
                        {format(new Date(item.new_deadline.replace('Z', '')), 'dd MMM, yyyy')}
                      </td>
                    </tr>
                  ))}
                  {(!data.new_deadline || data.new_deadline.length === 0) && (
                    <tr>
                      <td colSpan={3} className="px-4 py-2 text-center text-gray-500">
                        No milestone details available
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-between p-6 pt-2">
          <button onClick={() => setOpen(false)} className="text-sm font-medium text-gray-500 hover:text-gray-700">
            Cancel
          </button>
          <div className="flex gap-3">
            <Button
              variant="outline"
              onClick={() => handleAction('rejected')}
              disabled={isDeclining || isAccepting}
              className="min-w-[100px] border-red-500 text-red-500 hover:from-red-500 hover:via-red-500 hover:to-red-500 hover:text-white"
            >
              Reject
            </Button>
            <Button
              onClick={() => handleAction('approved')}
              disabled={isAccepting || isDeclining}
              className="min-w-[100px] bg-[#009688] text-white hover:bg-[#00796b]"
            >
              Accept
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
