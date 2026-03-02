'use client'

import { projectProposalSetting } from '@/components/forms/utils_min_max'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Calendar as CalendarComponent } from '@/components/ui/calendar'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Sheet, SheetClose, SheetContent, SheetFooter, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { cn, formatPriceWithUs } from '@/lib/utils'
import { useAddContractMutation } from '@/store/features/contract/contractApi'
import { useAddHireMutation } from '@/store/features/hire/hireApi'
import { format } from 'date-fns'
import { AlertCircle, Calendar, Plus, ShieldAlert, X } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'

type PaymentType = 'hourly' | 'projectBased' | 'milestoneBased'

interface Milestone {
  id: string
  title: string
  date: Date | undefined
  amount: string
}

export default function PaymentTermsForm({
  open,
  setOpen,
  projectPaymentType,
  amount,
  projectId,
  sellerId,
  type = 'proposal',
  redirect,
  proposedDeadline
}: {
  open: boolean
  setOpen: (open: boolean) => void
  sellerId: string
  projectId: string
  projectPaymentType: 'hourly' | 'projectBased' | 'milestoneBased'
  redirect?: string
  proposedDeadline?: string
  type?: 'proposal' | 'invite'
  amount: string | Milestone[]
}) {
  const [addContact, { isLoading: addContactLoading }] = useAddContractMutation()
  const [addHire, { isLoading: addHireLoading }] = useAddHireMutation()
  const { push } = useRouter()
  const [paymentType, setPaymentType] = useState<PaymentType>('hourly')
  const [hourlyRate, setHourlyRate] = useState('')
  const [fixedAmount, setFixedAmount] = useState('')
  const [milestones, setMilestones] = useState<Milestone[]>([
    {
      id: '',
      title: '',
      date: undefined,
      amount: ''
    }
  ])
  const [deadline, setDeadline] = useState<Date | undefined>(undefined) // for project based job only
  const [errors, setErrors] = useState<Record<string, string>>({})

  // vat invoice==>
  const [vatRequired, setVatRequired] = useState<boolean>(false)

  useEffect(() => {
    if (projectPaymentType === 'hourly') {
      setPaymentType('hourly')
      setHourlyRate(amount as string)
    }
    if (projectPaymentType === 'projectBased') {
      setPaymentType('projectBased')
      setFixedAmount(amount as string)
      if (proposedDeadline) setDeadline(new Date(proposedDeadline.replace('Z', '')))
    }
    if (projectPaymentType === 'milestoneBased') {
      setPaymentType('milestoneBased')
      setMilestones(
        (amount as Milestone[]).map((milestone: any) => ({
          id: milestone.id,
          title: milestone.title,
          amount: milestone.amount,
          date: milestone.date ? new Date(milestone.date.replace('Z', '')) : undefined
        }))
      )
    }
  }, [amount, projectPaymentType])

  const handlePaymentTypeChange = (value: PaymentType) => {
    setPaymentType(value)
    setErrors({})
  }

  const handleMilestoneChange = (id: string, field: keyof Milestone, value: any) => {
    setMilestones(m => m.map(milestone => (milestone.id === id ? { ...milestone, [field]: value } : milestone)))

    // Clear error for this field if it exists
    if (errors[`milestone_${id}_${field}`]) {
      setErrors({
        ...errors,
        [`milestone_${id}_${field}`]: ''
      })
    }
  }

  const addMilestone = () => {
    setMilestones([
      ...milestones,
      {
        id: Date.now().toString(),
        title: '',
        date: undefined,
        amount: ''
      }
    ])
  }

  const removeMilestone = (id: string) => {
    if (milestones.length > 1) {
      setMilestones(milestones.filter(milestone => milestone.id !== id))
    }
  }

  const validateForm = () => {
    const newErrors: Record<string, string> = {}

    if (paymentType === 'hourly') {
      if (!hourlyRate) {
        newErrors.hourlyRate = 'Range rate is required'
      } else {
        const rate = Number(hourlyRate.replace(/,/g, ''))
        if (isNaN(rate)) {
          newErrors.hourlyRate = 'Please enter a valid amount'
        } else {
          if (rate < projectProposalSetting.minPrice) {
            newErrors.hourlyRate = `Amount must be at least NPR ${formatPriceWithUs(projectProposalSetting.minPrice)}`
          } else if (rate > projectProposalSetting.maxPrice) {
            newErrors.hourlyRate = `Amount cannot exceed NPR ${formatPriceWithUs(projectProposalSetting.maxPrice)}`
          }
        }
      }
    } else if (paymentType === 'projectBased') {
      if (!deadline) {
        newErrors.deadline = 'Submission date is required'
      }
      if (!fixedAmount) {
        newErrors.fixedAmount = 'Fixed amount is required'
      } else {
        const amount = Number(fixedAmount.replace(/,/g, ''))
        if (isNaN(amount)) {
          newErrors.fixedAmount = 'Please enter a valid amount'
        } else {
          if (amount < projectProposalSetting.minPrice) {
            newErrors.fixedAmount = `Amount must be at least NPR ${formatPriceWithUs(projectProposalSetting.minPrice)}`
          } else if (amount > projectProposalSetting.maxPrice) {
            newErrors.fixedAmount = `Amount cannot exceed NPR ${formatPriceWithUs(projectProposalSetting.maxPrice)}`
          }
        }
      }
    } else if (paymentType === 'milestoneBased') {
      let totalAmount = 0

      milestones.forEach(milestone => {
        if (!milestone.title) {
          newErrors[`milestone_${milestone.id}_name`] = 'Milestone name is required'
        }
        if (!milestone.date) {
          newErrors[`milestone_${milestone.id}_date`] = 'Date is required'
        }
        if (!milestone.amount) {
          newErrors[`milestone_${milestone.id}_amount`] = 'Amount is required'
        } else {
          const amount = Number(milestone.amount.replace(/,/g, ''))
          if (isNaN(amount)) {
            newErrors[`milestone_${milestone.id}_amount`] = 'Please enter a valid amount'
          } else if (amount > projectProposalSetting.maxPrice) {
            newErrors[`milestone_${milestone.id}_amount`] = `Amount cannot exceed NPR ${projectProposalSetting.maxPrice}`
          } else if (amount < projectProposalSetting.minPrice) {
            newErrors[`milestone_${milestone.id}_amount`] =
              `Amount must be at least NPR ${formatPriceWithUs(projectProposalSetting.minPrice)}`
          } else if (amount > projectProposalSetting.maxPrice) {
            newErrors[`milestone_${milestone.id}_amount`] = `Amount cannot exceed NPR ${formatPriceWithUs(projectProposalSetting.maxPrice)}`
          } else {
            totalAmount += amount
          }
        }
      })

      // Optional: Total milestone amount limit check
      // if (totalAmount > 25000) {
      //   newErrors.totalMilestoneAmount = 'Total milestone amount cannot exceed NPR 25,000'
      // }
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  // milestone total amount

  function milestoneTotalAmount(milestones: Milestone[]) {
    return milestones.reduce((total, milestone) => {
      const amount = parseFloat(milestone.amount.replace(/,/g, '')) || 0
      return total + amount
    }, 0)
  }

  const handleSubmit = async () => {
    const amount =
      (paymentType === 'hourly' && hourlyRate) ||
      (paymentType === 'projectBased' && fixedAmount) ||
      (paymentType === 'milestoneBased' && milestoneTotalAmount(milestones)) ||
      0
    if (validateForm()) {
      const sendData = {
        amount: amount,
        paymentType: paymentType,
        sellerId: sellerId,
        projectId: projectId,
        milestones:
          (paymentType === 'milestoneBased' &&
            milestones[0].title != '' &&
            milestones.map(milestone => {
              if (!milestone.date) return milestone

              const dateObj = new Date(milestone.date)
              const endOfDate = new Date(Date.UTC(dateObj.getFullYear(), dateObj.getMonth(), dateObj.getDate(), 23, 59, 59, 999))
              return {
                title: milestone.title,
                date: endOfDate.toISOString(),
                amount: milestone.amount
              }
            })) ||
          [],
        deadline:
          paymentType === 'projectBased' && deadline
            ? (() => {
                const dateObj = new Date(deadline)
                const endOfDate = new Date(Date.UTC(dateObj.getFullYear(), dateObj.getMonth(), dateObj.getDate(), 23, 59, 59, 999))
                return endOfDate.toISOString()
              })()
            : undefined
      }

      if (paymentType !== 'milestoneBased') {
        if (Number(amount) > projectProposalSetting.maxPrice) {
          return setErrors({ amount: `Amount cannot exceed NPR ${projectProposalSetting.maxPrice}` })
        }
      }
      if (type === 'proposal') {
        // if (Number(amount) > 25000) {
        //   return setErrors({ amount: 'Amount cannot exceed NPR 25,000' })
        // }

        const toastId = toast.loading('Processing your Hire ...')
        const updatedData = { ...sendData, vatRequired }

        await addContact(updatedData)
          .unwrap()
          .then((res: any) => {
            if (res?.id) {
              toast.success('Hired successfully!', { id: toastId })
              setVatRequired(false)
              if (redirect) {
                push(redirect)
              }
              // modal close
              setOpen(false)
            } else {
              toast.error('Something went wrong! Please try again later', { id: toastId })
            }
          })
          .catch(error => {
            toast.error(error?.data?.message || 'Something went wrong! Please try again later', { id: toastId })
            setOpen(false)
          })
      }
      if (type === 'invite') {
        // if (Number(amount) > 25000) {
        //   return setErrors({ amount: 'Amount cannot exceed NPR 25,000' })
        // }
        const toastId = toast.loading('Request processing...')
        const updatedData = { ...sendData, vatRequired }
        await addHire(updatedData)
          .unwrap()
          .then((res: any) => {
            if (res?.id) {
              toast.success('Hiring Proposal sent successfully!', { id: toastId })
              setVatRequired(false)
              if (redirect) {
                push(redirect)
              }
              // modal close
              setOpen(false)
            } else {
              toast.error('Failed to send hiring Proposal. Please try again.', { id: toastId })
            }
          })
          .catch(error => {
            toast.error(error?.data?.message || 'Failed to send hiring Proposal. Please try again.', { id: toastId })
            setOpen(false)
          })
      }
    }
  }
  return (
    // job post details page hire button click (invite)
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetContent className="z-50 h-full w-[88%] pt-8 sm:w-[400px] md:z-40 md:h-dvh md:pt-20">
        <SheetHeader className="space-y-4 pb-0 md:pb-6">
          <div className="flex items-start justify-between">
            <div className="my-4 flex items-center gap-3">
              <div>
                <SheetTitle className="text-left text-xl font-semibold">Hire Contracts</SheetTitle>
                <p className="text-muted-foreground mt-1 text-sm">Manage your agreement details</p>
              </div>
            </div>
            <SheetClose asChild>
              <Button
                variant="ghost"
                size="sm"
                className="h-8 w-8 rounded-full p-0 hover:bg-gray-100 dark:hover:bg-gray-800"
                aria-label="Close dialog"
              >
                <X className="h-4 w-4" />
              </Button>
            </SheetClose>
          </div>
        </SheetHeader>
        <div className="grid flex-1 auto-rows-min gap-6 py-2 md:space-y-6">
          <RadioGroup value={paymentType} onValueChange={value => handlePaymentTypeChange(value as PaymentType)} className="space-y-6">
            {/* Hourly replace use in Range Payment Option */}
            {/* <div className="space-y-2">
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="hourly" id="hourly" />
                <Label htmlFor="hourly" className="font-medium">
                  Range Payment.
                </Label>
              </div>
              <p className="ml-6 text-sm text-gray-500">Seller will get payment after charged 7% freelancer charge fee</p>
              <div className="ml-6">
                <div className="relative">
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                    <span className="text-gray-500">NPR</span>
                  </div>
                  <Input
                    className="pl-12"
                    value={hourlyRate}
                    onChange={e => setHourlyRate(e.target.value)}
                    disabled={paymentType !== 'hourly'}
                  />
                </div>
                {errors.hourlyRate && <p className="mt-1 text-sm text-red-500">{errors.hourlyRate}</p>}
              </div>
            </div> */}

            {/* Fixed Payment Option */}
            <div className="mb-2 space-y-2">
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="projectBased" id="projectBased" />
                <Label htmlFor="fixed" className="font-medium">
                  Fixed Payment.
                </Label>
              </div>
              <div className="ml-6 space-y-2">
                <div>
                  <div className="relative">
                    <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                      <span className="text-sm text-gray-500 md:text-base">NPR</span>
                    </div>
                    <Input
                      className="pl-12 text-sm md:text-base"
                      value={fixedAmount}
                      onChange={e => setFixedAmount(e.target.value)}
                      disabled={paymentType !== 'projectBased'}
                    />
                  </div>
                  {errors.fixedAmount && <p className="mt-1 text-sm text-red-500">{errors.fixedAmount}</p>}
                  {Number(fixedAmount) > projectProposalSetting.maxPrice && (
                    <div className="my-2 w-full border p-2">
                      <ShieldAlert className="h-4 w-4 text-red-500" />
                      <p className="mt-1 text-xs text-red-500">
                        The maximum allowed amount is NPR {projectProposalSetting.maxPrice}. For larger projects, please consider using the
                        milestone payment option.
                      </p>
                    </div>
                  )}
                </div>
                <div>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className={cn('w-full justify-start text-left font-normal', !deadline && 'text-muted-foreground')}
                        disabled={paymentType !== 'projectBased'}
                      >
                        <Calendar className="mr-2 h-4 w-4" />
                        {deadline ? format(deadline, 'PPP') : 'Submission Date'}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                      <CalendarComponent
                        mode="single"
                        selected={deadline}
                        onSelect={setDeadline}
                        initialFocus
                        defaultMonth={deadline ? new Date(deadline) : new Date()}
                        key={deadline ? deadline.toString() : 'no-date'}
                        disabled={date => {
                          // Disable past dates
                          const today = new Date()
                          today.setHours(0, 0, 0, 0)
                          return date < today
                        }}
                      />
                    </PopoverContent>
                  </Popover>
                  {errors.deadline && <p className="mt-1 text-sm text-red-500">{errors.deadline}</p>}
                </div>
              </div>
            </div>

            {/* Milestone Option */}
            <div className="space-y-2">
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="milestoneBased" id="milestoneBased" />
                <Label htmlFor="milestone" className="font-medium">
                  Milestone
                </Label>
              </div>

              <div className="ml-6 space-y-8">
                {milestones.map((milestone, index) => (
                  <div key={milestone.id} className="relative space-y-2">
                    {milestones.length > 1 && (
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        className="absolute -top-2 right-0 -translate-y-1/2 transform border-0 bg-transparent p-0 text-red-500 shadow-none hover:bg-transparent hover:text-red-300"
                        onClick={() => removeMilestone(milestone.id)}
                        disabled={paymentType !== 'milestoneBased'}
                      >
                        <X className="h-4 w-4" />
                        <span className="sr-only">Remove</span>
                      </Button>
                    )}
                    <Input
                      className="text-sm md:text-base"
                      placeholder="Milestone name"
                      value={milestone.title}
                      onChange={e => handleMilestoneChange(milestone.id, 'title', e.target.value)}
                      disabled={paymentType !== 'milestoneBased'}
                    />
                    {errors[`milestone_${milestone.id}_name`] && (
                      <p className="text-sm text-red-500">{errors[`milestone_${milestone.id}_name`]}</p>
                    )}

                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          className={cn('w-full justify-start text-left font-normal', !milestone.date && 'text-muted-foreground')}
                          disabled={paymentType !== 'milestoneBased'}
                        >
                          <Calendar className="mr-2 h-4 w-4" />
                          {milestone.date ? format(milestone.date, 'PPP') : 'Select date'}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0">
                        <CalendarComponent
                          mode="single"
                          selected={milestone.date}
                          onSelect={date => {
                            handleMilestoneChange(milestone.id, 'date', date)
                          }}
                          defaultMonth={milestone.date ? new Date(milestone.date) : new Date()}
                          key={milestone.date ? milestone.date.toString() : 'no-date'}
                          initialFocus
                          disabled={date => {
                            // Disable past dates
                            const today = new Date()
                            today.setHours(0, 0, 0, 0)
                            if (date < today) return true

                            // For first milestone, just disable past dates
                            if (index === 0) return false

                            // For other milestones, disable dates before previous milestone's date
                            const prevMilestoneDate = new Date(milestones?.[index - 1]?.date ?? new Date())
                            prevMilestoneDate.setHours(0, 0, 0, 0)
                            return date <= prevMilestoneDate
                          }}
                        />
                      </PopoverContent>
                    </Popover>
                    {errors[`milestone_${milestone.id}_date`] && (
                      <p className="text-sm text-red-500">{errors[`milestone_${milestone.id}_date`]}</p>
                    )}

                    <div className="relative">
                      <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                        <span className="text-sm text-gray-500 md:text-base">NPR</span>
                      </div>
                      <Input
                        className="pl-12 text-sm md:text-base"
                        type="number"
                        value={milestone.amount}
                        onChange={e => handleMilestoneChange(milestone.id, 'amount', e.target.value)}
                        disabled={paymentType !== 'milestoneBased'}
                      />
                    </div>
                    {errors[`milestone_${milestone.id}_amount`] && (
                      <p className="text-sm text-red-500">{errors[`milestone_${milestone.id}_amount`]}</p>
                    )}
                  </div>
                ))}

                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="-mt-4 flex items-center text-teal-600 md:mt-0"
                  onClick={addMilestone}
                  disabled={paymentType !== 'milestoneBased'}
                >
                  <Plus className="mr-1 h-4 w-4" />
                  Add More
                </Button>
              </div>
            </div>
          </RadioGroup>
          <div className="pb-3">
            <div className="flex items-center space-x-2">
              <Checkbox
                className="rounded"
                id="vat-invoice"
                checked={vatRequired}
                onCheckedChange={checked => setVatRequired(checked as boolean)}
              />
              <Label htmlFor="vat-invoice" className="cursor-pointer">
                Do you need a VAT invoice from the seller?
              </Label>
            </div>

            {vatRequired && (
              <Alert variant="destructive" className="mt-4 border-red-500">
                <AlertCircle className="h-5 w-5" />
                <AlertTitle>Important Notice</AlertTitle>
                <AlertDescription>
                  <p>
                    VAT invoice will not be applicable for <span>Cash Payment.</span>
                  </p>
                </AlertDescription>
              </Alert>
            )}
          </div>
        </div>
        <SheetFooter className="gap-4">
          <Button variant="outline" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button
            isLoading={addContactLoading || addHireLoading}
            disabled={addContactLoading || addHireLoading}
            onClick={handleSubmit}
            className="bg-teal-600 hover:bg-teal-700"
          >
            Confirm
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}
