import CustomModal from '@/components/custom/CustomModal'
import { Button } from '@/components/ui/button'
import { buyerRoutes } from '@/routes/routes'
import { useUpdateContractMutation } from '@/store/features/contract/contractApi'
import { useRouter } from 'next/navigation'
import React, { useState } from 'react'
import toast from 'react-hot-toast'

export default function CancelContract({
  cancelContract,
  setCancelContract,
  contractId,
  status
}: {
  cancelContract: boolean
  setCancelContract: React.Dispatch<React.SetStateAction<boolean>>
  contractId: string
  status: 'pending' | 'active' | 'ended' | 'withdrawn' | 'rejected' | 'accepted'
}) {
  const [isChecked, setIsChecked] = useState(false)
  const { push } = useRouter()

  const [updateContract, { isLoading: cancelContractLoading }] = useUpdateContractMutation()

  const handleConfirm = () => {
    // Your confirmation logic here
    updateContract({ id: contractId, data: { status } })
      .unwrap()
      .then(() => {
        toast.success('Contract cancelled successfully')
        setCancelContract(false)
        // Redirect to the job post page after cancellation
        push(buyerRoutes.jobPost())
      })
      .catch(() => {
        toast.error('Something went wrong! Please try again later')
      })
  }

  return (
    <CustomModal
      open={cancelContract}
      setOpen={setCancelContract}
      className="mx-auto max-w-md rounded-lg bg-white p-6 text-center shadow-md"
      // title="Cancel Contract"
      // description="Are you sure you want to cancel this contract?"
    >
      <div className="">
        <h2 className="mb-4 text-xl font-semibold text-red-500">Are you absolutely sure?</h2>

        <p className="mb-4 text-gray-600">
          If you cancel 2 projects within a week or 3 projects within a month, your account will be subjected to review.
        </p>

        <a href="/privacy-policy" className="mb-4 inline-block text-sm text-blue-600 hover:text-blue-800">
          Learn More
        </a>

        <div className="mb-6 flex items-center">
          <input
            type="checkbox"
            id="agreeTerms"
            checked={isChecked}
            onChange={e => setIsChecked(e.target.checked)}
            className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
          />
          <label htmlFor="agreeTerms" className="ml-2 text-sm text-gray-700">
            Yes, I agree with all the terms & Conditions.
          </label>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:space-x-4">
          <Button
            disabled={!isChecked || cancelContractLoading}
            isLoading={cancelContractLoading}
            onClick={handleConfirm}
            className={`rounded-md px-4 py-2 ${isChecked ? 'bg-red-600 text-white hover:bg-red-700' : 'cursor-not-allowed bg-gray-300 text-gray-500'} flex-1 transition-colors`}
          >
            Yes, Cancel Contract
          </Button>
          <button
            onClick={() => setCancelContract(false)}
            className="flex-1 rounded-md bg-gray-200 px-4 py-2 text-gray-800 transition-colors hover:bg-gray-300"
          >
            Don't Cancel
          </button>
        </div>
      </div>
    </CustomModal>
  )
}
