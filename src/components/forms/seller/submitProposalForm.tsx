'use client'

import { Button } from '@/components/ui/button'
import { Form, FormControl } from '@/components/ui/form'
import { cn } from '@/lib/utils'
import { zodResolver } from '@hookform/resolvers/zod'
import { CalendarIcon, ShieldAlert, Trash2 } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import React, { useCallback, useMemo } from 'react'
import { Controller, useFieldArray, useForm } from 'react-hook-form'
import * as z from 'zod'

import { getSubscriptionAccess } from '@/app/subscriptionAccess'
import { default as InputField } from '@/components/custom/input'
import { Calendar } from '@/components/ui/calendar'
import { Label } from '@/components/ui/label'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { useAppSelector } from '@/hooks/use-store'
import { GetSettings } from '@/lib/getSettingsData'
import { submitProposalSchema } from '@/schemas'
import { useAddProjectProposalMutation } from '@/store/features/proposal/projectProposalApi'
import { addDays, format } from 'date-fns'
import toast from 'react-hot-toast'
import { JOB } from '../constants'

interface SubmitProposalFormProps {
  projectId: string
  projectPaymentType: 'fixed' | 'milestone' | 'hourly'
  minAmountOfProject: number
}

const SubmitProposalForm: React.FC<SubmitProposalFormProps> = ({ projectId, projectPaymentType, minAmountOfProject }) => {
  const { user } = useAppSelector(state => state.auth)
  const [addProjectProposal, { isLoading }] = useAddProjectProposalMutation()
  const router = useRouter()
  const subscriptionUser = getSubscriptionAccess()

  // Memoize settings to avoid recalculation
  const paymentSettings = useMemo(
    () => ({
      maxAmount: Number(GetSettings('amountMax')) || JOB.PRICE.MAX,
      minAmount: Number(GetSettings('amountMin')) || JOB.PRICE.MIN
    }),
    []
  )

  // Determine initial payment type based on project constraints
  const initialPaymentType = useMemo(() => {
    return minAmountOfProject < paymentSettings.maxAmount ? 'project' : 'milestone'
  }, [minAmountOfProject, paymentSettings.maxAmount])

  const form = useForm<z.infer<typeof submitProposalSchema>>({
    resolver: zodResolver(submitProposalSchema),
    defaultValues: {
      paymentType: initialPaymentType,
      rows: [
        {
          title: '',
          date: addDays(new Date(), 6),
          milestone: Math.max(minAmountOfProject, paymentSettings.minAmount)
        }
      ],
      bidAmount: Math.max(minAmountOfProject, paymentSettings.minAmount),
      message: '',
      deadline: addDays(new Date(), 6)
    },
    mode: 'onChange'
  })

  const {
    control,
    handleSubmit,
    watch,
    setValue,
    formState: { errors }
  } = form
  const { fields, append, remove } = useFieldArray({ control, name: 'rows' })

  // Watch form values
  const watchedValues = {
    paymentType: watch('paymentType'),
    rows: watch('rows'),
    bidAmount: watch('bidAmount')
  }

  // Calculate totals
  const calculations = useMemo(() => {
    const totalMilestoneAmount = watchedValues.rows?.reduce((acc, curr) => acc + Number(curr.milestone || 0), 0) || 0

    const platformFeeRate = user?.isTopRated
      ? subscriptionUser?.usageLimits?.platformFeeForTopSeller
      : subscriptionUser?.usageLimits?.platformFee

    const totalAmount = watchedValues.paymentType === 'project' ? watchedValues.bidAmount || 0 : totalMilestoneAmount

    const chargeFee = (platformFeeRate! / 100) * totalAmount
    const totalReceived = totalAmount - chargeFee

    return {
      totalMilestoneAmount,
      platformFeeRate,
      totalAmount,
      chargeFee,
      totalReceived
    }
  }, [watchedValues, user?.isTopRated, subscriptionUser?.usageLimits])

  // Function to calculate default date for new milestones
  const getDefaultDate = useCallback(
    (index: number) => {
      if (index === 0) return addDays(new Date(), 6)

      const prevDate = new Date(watchedValues.rows?.[index - 1]?.date ?? new Date())
      return addDays(prevDate, 6)
    },
    [watchedValues.rows]
  )

  // Handle payment type change
  const handlePaymentTypeChange = useCallback(
    (value: 'milestone' | 'project') => {
      if (value === 'milestone') {
        setValue('bidAmount', undefined)
        setValue('rows', [
          {
            title: '',
            date: getDefaultDate(0),
            milestone: Math.max(minAmountOfProject, paymentSettings.minAmount)
          }
        ])
      } else {
        setValue('rows', undefined)
        setValue('bidAmount', Math.max(minAmountOfProject, paymentSettings.minAmount))
      }
    },
    [setValue, getDefaultDate, minAmountOfProject, paymentSettings.minAmount]
  )

  // Handle milestone addition
  const handleAddMilestone = useCallback(() => {
    if (fields.length < 10) {
      append({
        title: '',
        date: getDefaultDate(fields.length),
        milestone: Math.max(minAmountOfProject, paymentSettings.minAmount)
      })
    }
  }, [fields.length, append, getDefaultDate, minAmountOfProject, paymentSettings.minAmount])

  // Handle form submission
  const onSubmit = async (data: z.infer<typeof submitProposalSchema>) => {
    try {
      const { bidAmount, message, rows } = data

      let deadline: string = ''

      if (watchedValues.paymentType === 'project' && data?.deadline) {
        const dateObj = new Date(data.deadline)
        const endOfDate = new Date(Date.UTC(dateObj.getFullYear(), dateObj.getMonth(), dateObj.getDate(), 23, 59, 59, 999))
        deadline = endOfDate.toISOString()
      }

      const milestones = rows?.map(row => {
        const dateObj = row.date ? new Date(row.date) : new Date()
        const endOfDate = new Date(Date.UTC(dateObj.getFullYear(), dateObj.getMonth(), dateObj.getDate(), 23, 59, 59, 999))
        return {
          title: row.title,
          date: endOfDate.toISOString(),
          amount: row.milestone
        }
      })

      const paymentTypeMap = {
        project: 'projectBased',
        milestone: 'milestoneBased'
      }

      const sendData = {
        amount: watchedValues.paymentType === 'project' ? bidAmount : calculations.totalMilestoneAmount,
        paymentType: paymentTypeMap[watchedValues.paymentType],
        message,
        projectId,
        milestones,
        deadline: watchedValues.paymentType === 'project' && deadline ? deadline : undefined
      }

      const response = await addProjectProposal(sendData).unwrap()

      if (response?.id) {
        toast.success('Proposal submitted successfully')
        router.push('/seller/find-work')
      } else {
        toast.error('Something went wrong! Please try again later')
      }
    } catch (error: any) {
      const errorMessage = error?.data?.message || 'Something went wrong! Please try again later'
      toast.error(errorMessage)
      console.error('Proposal Submission Failed', error)
    }
  }

  // Render milestone fields
  const renderMilestoneFields = () => (
    <>
      {fields.map((field, index) => {
        const isLocked = index < fields.length - 1

        return (
          <div
            key={field.id}
            className="my-5 grid grid-cols-1 items-start gap-4 rounded-lg bg-white p-4 md:grid-cols-3 md:bg-transparent lg:p-0"
          >
            {/* Milestone Title */}
            <div>
              <InputField type="text" label={`Milestone ${index + 1}`} placeholder="Milestone Title" name={`rows.${index}.title`} />
              {errors?.rows?.[index]?.title && <p className="mt-1 text-[13px] text-red-700">{errors.rows[index].title?.message}</p>}
            </div>

            {/* Date Input */}
            <div className="flex flex-col justify-between gap-2">
              <Label>Date</Label>
              <div className="mt-1">
                <Controller
                  name={`rows.${index}.date`}
                  control={control}
                  render={({ field }) => (
                    <Popover>
                      <PopoverTrigger asChild className="bg-white shadow-sm">
                        <FormControl>
                          <Button variant="outline" className="w-full justify-start text-left font-normal" disabled={isLocked}>
                            <CalendarIcon className="mr-2 h-4 w-4" />
                            {field?.value && !isNaN(new Date(field.value).getTime()) ? format(new Date(field.value), 'PPP') : 'Select date'}
                          </Button>
                        </FormControl>
                      </PopoverTrigger>
                      {!isLocked && (
                        <PopoverContent className="w-auto p-0">
                          <Calendar
                            mode="single"
                            selected={field.value}
                            onSelect={field.onChange}
                            initialFocus
                            defaultMonth={field.value ? new Date(field.value) : new Date()}
                            key={field.value ? field.value.toString() : 'no-date'}
                            disabled={date => {
                              const today = new Date()
                              today.setHours(0, 0, 0, 0)
                              if (date < today) return true

                              if (index === 0) return false

                              const prevMilestoneDate = new Date(watchedValues.rows?.[index - 1]?.date ?? new Date())
                              prevMilestoneDate.setHours(0, 0, 0, 0)
                              return date <= prevMilestoneDate
                            }}
                          />
                        </PopoverContent>
                      )}
                    </Popover>
                  )}
                />
              </div>
              {isLocked && <span className="mt-1 text-xs text-gray-400">Cannot change date after adding next milestone</span>}
            </div>

            {/* Amount Input with Delete Button */}
            <div className="grid grid-cols-5 items-end gap-2">
              <div className="col-span-4 flex flex-col justify-between">
                <InputField label="NPR" type="number" placeholder="Enter amount" name={`rows.${index}.milestone`} />
                {errors?.rows?.[index]?.milestone && (
                  <p className="mt-1 text-[13px] text-red-700">{errors.rows[index].milestone?.message}</p>
                )}
              </div>
              <div
                onClick={() => fields.length > 1 && remove(index)}
                className={cn(
                  'col-span-1 mb-2 flex cursor-pointer items-center justify-center',
                  fields.length === 1 && 'pointer-events-none opacity-50'
                )}
              >
                <Trash2 className="h-5 w-5 text-red-600 hover:text-red-900" />
              </div>
            </div>
          </div>
        )
      })}

      {fields.length < 10 && (
        <button type="button" onClick={handleAddMilestone} className="text-primary-150 mt-4 w-fit cursor-pointer text-sm hover:underline">
          Add More +
        </button>
      )}
    </>
  )

  const renderProjectDeadline = () => (
    <div className="my-5 grid grid-cols-1 items-start gap-4 rounded-lg bg-white p-4 md:grid-cols-3 md:bg-transparent lg:p-0">
      {/* Date Input */}
      <div className="flex flex-col justify-between gap-2">
        <Label>Submission Date</Label>
        <div className="mt-1">
          <Controller
            name={`deadline`}
            control={control}
            render={({ field }) => (
              <Popover>
                <PopoverTrigger asChild className="bg-white shadow-sm">
                  <FormControl>
                    <Button variant="outline" className="w-full justify-start text-left font-normal">
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {field?.value && !isNaN(new Date(field.value).getTime()) ? format(new Date(field.value), 'PPP') : 'Select date'}
                    </Button>
                  </FormControl>
                </PopoverTrigger>

                <PopoverContent className="w-auto p-0">
                  <Calendar
                    mode="single"
                    selected={field.value}
                    onSelect={field.onChange}
                    initialFocus
                    defaultMonth={field.value ? new Date(field.value) : new Date()}
                    key={field.value ? field.value.toString() : 'no-date'}
                    disabled={date => {
                      const today = new Date()
                      today.setHours(0, 0, 0, 0)
                      return date < today
                    }}
                  />
                </PopoverContent>
              </Popover>
            )}
          />
          {errors?.deadline?.message && <p className="mt-1 text-[13px] text-red-700">{errors?.deadline?.message}</p>}
        </div>
      </div>
    </div>
  )

  // Don't render payment options for milestone-only projects
  const showPaymentOptions = projectPaymentType === 'fixed' || projectPaymentType === 'hourly'

  return (
    <Form {...form}>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
        <div className="rounded-lg border border-gray-200 bg-gray-50 p-6 text-[#3F3F46]">
          <h2 className="text-sm font-medium text-gray-800">Payment Terms</h2>
          <p className="mt-2 text-sm text-gray-600">How do you want to be paid?</p>

          {showPaymentOptions ? (
            <>
              <Controller
                name="paymentType"
                control={control}
                render={({ field }) => (
                  <RadioGroup
                    defaultValue={initialPaymentType}
                    onValueChange={(value: 'milestone' | 'project') => {
                      field.onChange(value)
                      handlePaymentTypeChange(value)
                    }}
                    className="mt-4 space-y-4"
                  >
                    <div className="flex items-start space-x-2">
                      <RadioGroupItem className="shrink-0" value="milestone" id="milestone" />
                      <Label htmlFor="milestone">
                        <span className="text-sm text-gray-800">By Milestone</span>
                        <p className="mt-1 text-sm text-gray-600">
                          Divide the project into smaller segments, called milestones. You will be paid for milestones as they are completed
                          and approved.
                        </p>
                      </Label>
                    </div>
                    <div className="flex items-start space-x-2">
                      <RadioGroupItem value="project" id="project" />
                      <Label htmlFor="project">
                        <span className="text-sm text-gray-800">By Project</span>
                        <p className="mt-1 text-sm text-gray-600">You will be paid for the project as a whole.</p>
                      </Label>
                    </div>
                  </RadioGroup>
                )}
              />

              {watchedValues.paymentType === 'milestone' ? renderMilestoneFields() : renderProjectDeadline()}

              {/* Total Price/Bid Section */}
              <div className="mt-10 flex flex-col items-center justify-between md:flex-row">
                <div>
                  <h2 className="font-semibold text-[#3F3F46]">{watchedValues.paymentType === 'milestone' ? 'Total Price' : 'Bid'}</h2>
                  <p className="text-sm">
                    {watchedValues.paymentType === 'milestone'
                      ? 'This includes all milestones and is the amount your client will pay.'
                      : 'As client fixed the price, You have no chance to propose any amount.'}
                  </p>
                  {watchedValues.paymentType !== 'milestone' && errors.bidAmount?.type === 'too_big' && (
                    <div className="-m-1 my-2 flex w-full items-center justify-center gap-1 border p-2">
                      <ShieldAlert className="h-4 w-4 text-red-500" />
                      <p className="mt-1 text-xs text-red-500">
                        The maximum allowed amount is NPR {paymentSettings.maxAmount}. For larger projects, please consider using the
                        milestone payment option.
                      </p>
                    </div>
                  )}
                </div>

                {watchedValues.paymentType !== 'milestone' ? (
                  <InputField
                    label="NPR"
                    className="mt-3 w-full text-base! md:w-[320px] md:text-right"
                    type="number"
                    placeholder="Enter amount"
                    name="bidAmount"
                  />
                ) : (
                  <div className="mt-3 flex h-9 w-full items-center justify-between rounded-md border border-gray-300 bg-white px-3 shadow-sm md:w-[320px]">
                    <h2>NPR</h2>
                    <h2>{calculations.totalMilestoneAmount.toFixed(2)}</h2>
                  </div>
                )}
              </div>
            </>
          ) : (
            // For milestone-only projects, show milestone fields directly
            renderMilestoneFields()
          )}

          {/* Platform Fee Section */}
          <div className="mt-10 flex flex-col items-center justify-between md:flex-row">
            <div className="text-[#3F3F46]/60">
              <h2 className="font-semibold">{calculations.platformFeeRate}% Freelancer Charge Fee</h2>
              <p className="text-sm">This percentage changes based on the payment amount.</p>
            </div>

            <div className="flex w-full flex-row items-center justify-center gap-4 md:w-auto">
              <div className="mt-3 flex h-9 w-full items-center justify-between rounded-md border border-gray-200 bg-white px-3 text-[#3F3F46]/60 md:mt-0 md:w-[320px]">
                <h2>NPR</h2>
                <h2>{calculations.chargeFee.toFixed(2)}</h2>
              </div>
            </div>
          </div>

          {/* You Will Receive Section */}
          <div className="mt-10 flex flex-col items-center justify-between md:flex-row">
            <div>
              <h2 className="font-semibold text-[#3F3F46]">You Will Receive</h2>
              <p className="text-sm">After charge fee, this is the amount you will receive.</p>
            </div>
            <div className="flex w-full flex-row items-center justify-center gap-4 md:w-auto">
              <div className="mt-3 flex h-9 w-full items-center justify-between rounded-md border border-gray-300 bg-white px-3 shadow-sm md:mt-0 md:w-[320px]">
                <h2>NPR</h2>
                <h2>{calculations.totalReceived.toFixed(2)}</h2>
              </div>
            </div>
          </div>
        </div>

        <InputField
          label="Cover Letter"
          type="textarea"
          placeholder="Write your cover letter..."
          name="message"
          className="mt-6 max-h-96"
        />

        <div className="mt-6 flex justify-between">
          <Button disabled={isLoading} isLoading={isLoading} type="submit" className="px-6 py-2 text-sm text-white">
            Submit Proposal
          </Button>
          <Link href="/seller/find-work">
            <Button type="button" variant="outline">
              Cancel
            </Button>
          </Link>
        </div>
      </form>
    </Form>
  )
}

export default SubmitProposalForm
