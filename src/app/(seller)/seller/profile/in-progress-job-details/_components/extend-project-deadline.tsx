'use client'

import InputField from '@/components/custom/input'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Form } from '@/components/ui/form'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { useExtendContractDeadlineMutation, useUpdateDeadlineExtensionRequestMutation } from '@/store/features/contract/contractApi'
import { TContractData } from '@/types'
import { zodResolver } from '@hookform/resolvers/zod'
import { format } from 'date-fns'
import { InfoIcon } from 'lucide-react'
import { useRef, useState } from 'react'
import { useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import z from 'zod'

// Add the schema here or import it
const extendDeadlineSchema = z.object({
  reason: z
    .string()
    .min(1, 'Please provide a reason for the deadline extension')
    .min(10, 'Reason must be at least 10 characters long')
    .max(500, 'Reason must not exceed 500 characters'),
  new_deadline: z
    .date({ required_error: 'Please select a new deadline' })
    .nullable()
    .refine(date => !!date, {
      message: 'Please select a new deadline'
    })
    .refine(
      date => {
        const selectedDate = new Date(date)
        const today = new Date()
        today.setHours(0, 0, 0, 0)
        return selectedDate > today
      },
      {
        message: 'New deadline must be a future date'
      }
    )
})

type ExtendDeadlineFormData = z.infer<typeof extendDeadlineSchema>

interface IProps {
  contractData: TContractData
}

export default function ExtendProjectDeadline({ contractData }: IProps) {
  const [open, setOpen] = useState(false)
  const [extendDeadline, { isLoading: isExtending }] = useExtendContractDeadlineMutation()
  const [updateDeadlineExtension, { isLoading: isUpdating }] = useUpdateDeadlineExtensionRequestMutation()

  const [isPopoverOpen, setIsPopoverOpen] = useState(false)
  const timerRef = useRef<NodeJS.Timeout | null>(null)

  const handleMouseEnter = () => {
    if (timerRef.current) clearTimeout(timerRef.current)
    setIsPopoverOpen(true)
  }

  const handleMouseLeave = () => {
    timerRef.current = setTimeout(() => {
      setIsPopoverOpen(false)
    }, 100)
  }

  const isLoading = isExtending || isUpdating
  const form = useForm({
    resolver: zodResolver(extendDeadlineSchema),
    defaultValues: {
      reason: '',
      new_deadline: undefined
    }
  })

  const contractId = contractData.id
  const isDeadlineMissed = contractData?.status === 'deadline_exceeded'
  const deadline = contractData?.deadline
  const percentMapper = [100, 100, 75, 50]
  const percentage = percentMapper[Number(contractData?.deadline_exceed_count)] || 0
  const isPendingExtendRequest = contractData?.deadlineExtendRequests?.some(req => req.status === 'pending')
  //   const isExtendRequestDeclined = contractData?.deadlineExtendRequests?.some(req => req.status === 'declined')

  const onSubmit = async (data: ExtendDeadlineFormData) => {
    const dateObj = new Date(data.new_deadline)
    const endOfDate = new Date(Date.UTC(dateObj.getFullYear(), dateObj.getMonth(), dateObj.getDate(), 23, 59, 59, 999))
    const newDeadline = endOfDate.toISOString()

    try {
      if (isPendingExtendRequest) {
        const pendingRequest = contractData?.deadlineExtendRequests?.find(req => req.status === 'pending')

        if (pendingRequest) {
          const updatedNewDeadline = pendingRequest.new_deadline.map((item: any) => ({
            id: item.id,
            requestId: item.requestId,
            extend_for: 'contract',
            contractId: contractId,
            milestoneId: item.milestoneId,
            new_deadline: newDeadline
          }))

          await updateDeadlineExtension({
            id: pendingRequest.id,
            data: {
              reason: data.reason,
              extend_for: 'contract',
              contractId: contractId,
              new_deadline: updatedNewDeadline
            }
          }).unwrap()

          toast.success('Deadline extension request updated!')
        }
      } else {
        await extendDeadline({
          reason: data.reason,
          extend_for: 'contract',
          contractId: contractId,
          new_deadline: [
            {
              contractId: contractId,
              new_deadline: newDeadline
            }
          ]
        }).unwrap()

        toast.success('Deadline extend request sent!')
      }
      setOpen(false)
      form.reset()
    } catch (error: any) {
      toast.error(error?.data?.message || 'Deadline extend request failed!')
    }
  }

  const isDisabled = false // TODO: Implement logic to disable button
  const TriggerButton = () => (
    <Button
      variant="outline"
      disabled={isDisabled}
      onClick={() => {
        setOpen(true)
        setIsPopoverOpen(false)
      }}
      className={`h-auto border px-2.5 py-[2.5px] hover:from-white hover:via-white hover:to-white focus-visible:ring-0 ${
        isDisabled
          ? 'cursor-not-allowed border-gray-300 text-gray-400 hover:border-gray-300 hover:text-gray-400'
          : 'border-[#023D54] text-[#023D54] hover:border-[#023D54] hover:text-[#023D54]'
      }`}
    >
      Extend Deadline
    </Button>
  )

  return (
    <>
      {contractData?.status === 'active' && !isDisabled ? (
        <Popover open={isPopoverOpen} onOpenChange={setIsPopoverOpen}>
          <PopoverTrigger asChild onMouseEnter={handleMouseEnter} onMouseLeave={handleMouseLeave}>
            <InfoIcon className="size-5 cursor-pointer" />
          </PopoverTrigger>
          <PopoverContent
            className="border-none bg-transparent p-0 shadow-none"
            side="bottom"
            align="start"
            sideOffset={8}
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
          >
            <TriggerButton />
          </PopoverContent>
        </Popover>
      ) : (
        <TriggerButton />
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
          <DialogHeader className="mb-6">
            <DialogTitle className="flex items-center gap-2 text-2xl text-[#023D54]">Request Deadline Extension</DialogTitle>
            {isDeadlineMissed && deadline && (
              <p className="text-[#E82F2F]">
                The delivery date passed on {format(deadline, 'dd MMM yyyy')}. You can request a revised deadline. The buyer may accept or
                decline.
              </p>
            )}
          </DialogHeader>
          <div className="mb-9 space-y-2 text-[#3F3F46]">
            <h3 className="text-base font-bold">Project Summery Card</h3>
            <div className="space-y-2 rounded-lg border border-[#E4E4E7] px-3 py-2">
              <p>
                Project Name : <span className="font-bold">{contractData?.project?.title || 'Untitled Project'}</span>
              </p>
              <p>
                Current Deadline: <span className="font-bold">{deadline ? format(deadline, 'dd MMM yyyy') : 'N/A'}</span>
              </p>
              <p>
                Status :{' '}
                {isDeadlineMissed ? (
                  <Badge variant="secondary" className="bg-[#E82F2F]">
                    Missed Deadline
                  </Badge>
                ) : (
                  <Badge variant="secondary" className="bg-[#325EFC]">
                    In progress
                  </Badge>
                )}
              </p>
            </div>
          </div>
          <Form {...form}>
            <form className="space-y-2 text-[#3F3F46]" onSubmit={form.handleSubmit(onSubmit)}>
              <h3 className="text-base font-bold">Extend Your Deadline</h3>
              <div className="mb-10 space-y-3">
                <InputField
                  type="textarea"
                  name="reason"
                  label="Why do you need extra time?"
                  placeholder="Explain the reason for requesting additional days…"
                />
                <InputField
                  type="datetime"
                  name="new_deadline"
                  label="Select New Deadline"
                  placeholder="Choose your preferred deadline."
                  disabledDate={(date: Date) => {
                    let deadlineDate: Date
                    if (deadline) {
                      deadlineDate = new Date(deadline)
                    } else {
                      deadlineDate = new Date()
                    }
                    deadlineDate.setUTCHours(23, 59, 59, 999)
                    return date < deadlineDate
                  }}
                />
              </div>
              <div className="mb-10 space-y-2.5">
                <h4 className="font-inter text-sm font-semibold text-[#3F3F46]">Important Notes</h4>
                <ul className="text-primary list-disc pl-4 text-sm">
                  {isDeadlineMissed ? (
                    <>
                      <li>Submitting this request does NOT guarantee approval.</li>
                      {percentage > 0 && percentage < 100 && (
                        <li>
                          As you missed the deadline, if the buyer accepts your request, you will receive only {percentage}% of the project
                          payment.
                        </li>
                      )}
                    </>
                  ) : (
                    <>
                      <li>
                        Your request will be sent to the buyer for approval. You must wait for their response before the deadline changes.
                      </li>
                    </>
                  )}
                </ul>
              </div>
              <div className="flex items-center justify-end gap-4">
                <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" isLoading={isLoading}>
                  Submit Request
                </Button>
              </div>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </>
  )
}
