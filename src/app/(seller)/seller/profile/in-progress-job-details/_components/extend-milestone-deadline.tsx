'use client'

import InputField from '@/components/custom/input'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Form } from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { useExtendContractDeadlineMutation, useUpdateDeadlineExtensionRequestMutation } from '@/store/features/contract/contractApi'
import { Milestone, TContractData } from '@/types'
import { zodResolver } from '@hookform/resolvers/zod'
import { format } from 'date-fns'
import { InfoIcon } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useFieldArray, useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import z from 'zod'

// Add the schema here or import it
const extendDeadlineSchema = z
  .object({
    reason: z
      .string()
      .min(1, 'Please provide a reason for the deadline extension')
      .min(10, 'Reason must be at least 10 characters long')
      .max(500, 'Reason must not exceed 500 characters'),
    milestones: z.array(
      z.object({
        milestoneId: z.string().min(1, 'Milestone Id is required'),
        new_deadline: z
          .date({ required_error: 'Please select a new deadline' })
          .nullable()
          .refine(date => !!date, {
            message: 'Please select a new deadline'
          }),
        status: z.any()
      })
    )
  })
  .superRefine((data, ctx) => {
    // Validate that non-completed milestones are on or after today
    data.milestones.forEach((m, i) => {
      if (m.status !== 'completed' && m.new_deadline) {
        const today = new Date()
        today.setHours(0, 0, 0, 0)
        if (new Date(m.new_deadline).setHours(0, 0, 0, 0) < today.getTime()) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: 'Deadline must be on or after today',
            path: ['milestones', i, 'new_deadline']
          })
        }
      }
    })

    // Validate that each milestone deadline is before the next one
    for (let i = 0; i < data.milestones.length - 1; i++) {
      const currentDeadline = data.milestones[i].new_deadline
      const nextDeadline = data.milestones[i + 1].new_deadline

      if (currentDeadline && nextDeadline) {
        if (new Date(currentDeadline).setHours(0, 0, 0, 0) > new Date(nextDeadline).setHours(0, 0, 0, 0)) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: `Deadline must be on or before the next milestone`,
            path: ['milestones', i, 'new_deadline']
          })
        }
      }
    }

    // Also validate that each milestone (except the first) is after the previous one
    for (let i = 1; i < data.milestones.length; i++) {
      const currentDeadline = data.milestones[i].new_deadline
      const prevDeadline = data.milestones[i - 1].new_deadline

      if (currentDeadline && prevDeadline) {
        if (new Date(currentDeadline).setHours(0, 0, 0, 0) < new Date(prevDeadline).setHours(0, 0, 0, 0)) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: `Deadline must be on or after the previous milestone`,
            path: ['milestones', i, 'new_deadline']
          })
        }
      }
    }
  })

type ExtendDeadlineFormData = z.infer<typeof extendDeadlineSchema>

interface IProps {
  milestone: Milestone
  contractData: TContractData
}

export default function ExtendMilestoneDeadline({ milestone, contractData }: IProps) {
  const allMilestones = contractData?.milestones
  const isPendingExtendRequest = contractData?.deadlineExtendRequests?.some(req => req.status === 'pending')
  //   const isExtendRequestDeclined = contractData?.deadlineExtendRequests?.some(req => req.status === 'declined')
  const contractId = contractData.id
  const isDeadlineMissed = milestone.status === 'deadline_exceeded'
  const deadline = milestone.date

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
    mode: 'onChange',
    resolver: zodResolver(extendDeadlineSchema),
    defaultValues: {
      reason: '',
      milestones: allMilestones.map(m => ({
        milestoneId: m.id,
        new_deadline: new Date(m.date.replace('Z', '')),
        status: m.status
      }))
    }
  })

  const { fields } = useFieldArray({
    control: form.control,
    name: 'milestones'
  })

  // Reset form when milestones change or dialog opens
  useEffect(() => {
    if (open) {
      form.reset({
        reason: '',
        milestones: allMilestones.map(m => ({
          milestoneId: m.id,
          new_deadline: new Date(m.date.replace('Z', '')),
          status: m.status
        }))
      })
      form.trigger('milestones')
    }
  }, [open])

  const onSubmit = async (data: ExtendDeadlineFormData) => {
    const formattedDeadlines = data.milestones
      .filter(m => m.status !== 'completed')
      .map(m => {
        const dateObj = new Date(m.new_deadline!)
        const endOfDate = new Date(Date.UTC(dateObj.getFullYear(), dateObj.getMonth(), dateObj.getDate(), 23, 59, 59, 999))

        return {
          milestoneId: m.milestoneId,
          contractId: contractId,
          new_deadline: endOfDate.toISOString()
        }
      })
    try {
      if (isPendingExtendRequest) {
        const pendingRequest = contractData?.deadlineExtendRequests?.find(req => req.status === 'pending')

        if (pendingRequest) {
          // const updatedNewDeadline = pendingRequest.new_deadline.map((item: any) => {
          //   if (item.milestone.status !== 'completed') {
          //     return {
          //       id: item.id,
          //       requestId: item.requestId,
          //       extend_for: 'milestone',
          //       contractId: contractId,
          //       milestoneId: item.milestoneId,
          //       new_deadline: formattedDeadlines.find(d => d.milestoneId === item.milestoneId)?.new_deadline
          //     }
          //   }
          //   console.log(item, 'for pendingRequest')
          // })
          const updatedNewDeadline = pendingRequest.new_deadline
            .filter((item: any) => item.milestone.status !== 'completed')
            .map((item: any) => ({
              id: item.id,
              requestId: item.requestId,
              extend_for: 'milestone',
              contractId: contractId,
              milestoneId: item.milestoneId,
              new_deadline: formattedDeadlines.find(d => d.milestoneId === item.milestoneId)?.new_deadline
            }))

          await updateDeadlineExtension({
            id: pendingRequest.id,
            data: {
              reason: data.reason,
              extend_for: 'milestone',
              contractId: contractId,
              new_deadline: updatedNewDeadline
            }
          }).unwrap()

          toast.success('Deadline extension request updated!')
        }
      } else {
        await extendDeadline({
          reason: data.reason,
          extend_for: 'milestone',
          contractId: contractId,
          new_deadline: formattedDeadlines
        }).unwrap()

        toast.success('Deadline extend request sent!')
      }

      setOpen(false)
      form.reset()
    } catch (error: any) {
      toast.error(error?.data?.message || 'Deadline extend request failed!')
    }
  }

  const percentMapper = [100, 100, 75, 50]
  const percentage = percentMapper[Number(milestone?.deadline_exceed_count)] || 0

  const watchedMilestones = form.watch('milestones')
  const isDeadlineChanged =
    watchedMilestones?.some((m, index) => {
      if (!m.new_deadline) return false
      const originalDate = format(new Date(allMilestones[index].date), 'yyyy-MM-dd')
      const newDate = format(new Date(m.new_deadline), 'yyyy-MM-dd')
      return originalDate !== newDate
    }) || false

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
      {!isDeadlineMissed && !isDisabled ? (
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
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader className="mb-6">
            <DialogTitle className="flex items-center gap-2 text-2xl text-[#023D54]">Request Deadline Extension</DialogTitle>
            {isDeadlineMissed && deadline && (
              <p className="text-[#E82F2F]">
                The delivery date for current milestone passed on {format(deadline, 'dd MMM yyyy')}. You can request a revised deadline. The
                buyer may accept or decline.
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
                Milestone : <span className="font-bold">{milestone.title}</span>
              </p>
              <p>
                Deadline: <span className="font-bold">{deadline ? format(deadline, 'dd MMM yyyy') : 'N/A'}</span>
              </p>
              <p>
                Status :{' '}
                {isDeadlineMissed ? (
                  <Badge variant="secondary" className="bg-[#E82F2F] hover:bg-[#E82F2F]/90">
                    Missed Deadline
                  </Badge>
                ) : milestone.status === 'not_started' ? (
                  <Badge variant="secondary">Upcoming</Badge>
                ) : milestone.status === 'completed' ? (
                  <Badge variant="secondary" className="bg-primary hover:bg-primary/90">
                    Completed
                  </Badge>
                ) : (
                  <Badge variant="secondary" className="bg-[#325EFC] hover:bg-[#325EFC]/90">
                    In progress
                  </Badge>
                )}
              </p>
            </div>
          </div>
          <Form {...form}>
            <form className="space-y-2 text-[#3F3F46]" onSubmit={form.handleSubmit(onSubmit)}>
              <h3 className="text-base font-bold">Extend Your Deadline</h3>
              <div className="mb-10 space-y-4">
                <InputField
                  type="textarea"
                  name="reason"
                  label="Why do you need extra time?"
                  placeholder="Explain the reason for requesting additional days…"
                />

                <div className="space-y-3">
                  <Label className="flex items-center gap-1">Select New Deadline</Label>
                  {fields.map((field, index) => {
                    const milestone = allMilestones[index]
                    const isInvalid = form.formState.errors.milestones?.[index]?.new_deadline

                    return (
                      <div className="grid gap-2 min-[450px]:grid-cols-2 min-[450px]:gap-4" key={field.id}>
                        <Input value={milestone.title} placeholder={`Milestone ${index + 1}`} readOnly />

                        <div>
                          <InputField
                            type="datetime"
                            name={`milestones.${index}.new_deadline`}
                            disabled={milestone.status === 'completed'}
                            className={isInvalid ? 'border-destructive hover:border-primary text-destructive' : ''}
                            showErrorMessage={false}
                            placeholder="Choose your preferred new deadline."
                            disabledDate={(date: Date) => {
                              if (allMilestones[index].status === 'completed') return false

                              const originalDeadline = new Date(allMilestones[index].date)
                              originalDeadline.setHours(0, 0, 0, 0)
                              const today = new Date()
                              today.setHours(0, 0, 0, 0)

                              if (index > 0) {
                                const prevDeadline = form.watch(`milestones.${index - 1}.new_deadline`)
                                if (prevDeadline) {
                                  const prevDate = new Date(prevDeadline)
                                  prevDate.setHours(0, 0, 0, 0)
                                  return date < today || date < originalDeadline || date < prevDate
                                }
                              }

                              return date < today || date < originalDeadline
                            }}
                          />
                          {form.formState.errors.milestones?.[index]?.new_deadline && (
                            <p className="text-destructive mt-2 text-sm">
                              {form.formState.errors.milestones[index]?.new_deadline?.message}
                            </p>
                          )}
                        </div>
                      </div>
                    )
                  })}
                </div>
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
                <Button type="submit" isLoading={isLoading} disabled={!isDeadlineChanged || !form.formState.isValid}>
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
