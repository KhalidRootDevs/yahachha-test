import CustomModal from '@/components/custom/CustomModal'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { useAuth } from '@/hooks/use-auth'
import { buyerRoutes, sellerRoutes } from '@/routes/routes'
import { useAddDisputeMutation } from '@/store/features/dispute/disputeApi'
import { useRouter } from 'next/navigation'
import React, { useState } from 'react'
import toast from 'react-hot-toast'

export default function DisputeMOdal({
  disputeModal,
  setDisputeModal,
  contractId,
  milestoneId
}: {
  disputeModal: boolean
  setDisputeModal: React.Dispatch<React.SetStateAction<boolean>>
  contractId: string
  milestoneId?: string
}) {
  const [text, setText] = useState('')
  const maxChars = 600
  const charsLeft = maxChars - text.length
  const [addDispute, { isLoading }] = useAddDisputeMutation()
  const { push } = useRouter()
  const router = useRouter()
  const { user } = useAuth()

  const handleSubmit = async () => {
    await addDispute({ reason: text, contractId, milestoneId })
      .unwrap()
      .then(res => {
        setDisputeModal(false)
        setText('')
        if (res.id) {
          toast.success('Dispute Submit successfully')
          if (user.user.role.name === 'buyer') {
            push(buyerRoutes.jobPost('t=all-contract&ac=active'))
          }
          if (user.user.role.name === 'seller') {
            push(sellerRoutes.profileInfo('t=workHistory&ac=inprogress'))
          }
        } else {
          toast.error(res.message || 'Something went wrong please try again')
        }
      })
      .catch(error => {
        toast.error(error?.data?.message || 'Something went wrong please try again')
      })
  }

  return (
    <CustomModal
      open={disputeModal}
      setOpen={setDisputeModal}
      className="mx-auto max-w-md rounded-lg bg-white p-6 text-start shadow-md"
      // title="Cancel Contract"
      // description="Are you sure you want to cancel this contract?"
    >
      <div>
        <h2 className="text-md mb-2 text-xl font-bold">Dispute</h2>
        <div className="space-y-2">
          <label className="text-sm font-medium">Write Your Comment</label>
          <Textarea
            placeholder="Type here..."
            value={text}
            onChange={e => setText(e.target.value)}
            maxLength={maxChars}
            className="min-h-[120px] resize-none"
          />
          <div className="text-start text-xs text-gray-400">{charsLeft} Characters Left</div>
        </div>
        <div className="mt-3 space-y-2">
          <Button
            isLoading={isLoading}
            disabled={isLoading}
            onClick={handleSubmit}
            className="w-full bg-teal-600 text-white hover:bg-teal-700"
          >
            Submit
          </Button>

          <Button onClick={() => setDisputeModal(false)} variant="ghost" className="w-full text-gray-500">
            Later
          </Button>
        </div>
      </div>
    </CustomModal>
  )
}
