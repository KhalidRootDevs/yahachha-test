'use client'

import InputField from '@/components/custom/input'
import { projectProposalSetting } from '@/components/forms/utils_min_max'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Separator } from '@/components/ui/separator'
import { Sheet, SheetClose, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Textarea } from '@/components/ui/textarea'
import { useUpdateProjectProposalMutation } from '@/store/features/proposal/projectProposalApi'
import type { Milestone } from '@/types'
import { zodResolver } from '@hookform/resolvers/zod'
import { format } from 'date-fns'
import { CalendarIcon, Clock, Plus, Target, Trash2, X } from 'lucide-react'
import { useState } from 'react'
import { useFieldArray, useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import { z } from 'zod'

// Define the milestone schema with price validation
const milestoneSchema = z.object({
  title: z.string().min(1, 'Milestone title is required'),
  date: z.any().optional(),
  amount: z.coerce
    .number()
    .min(projectProposalSetting.minPrice, `Amount must be at least NPR ${projectProposalSetting.minPrice}`)
    .max(projectProposalSetting.maxPrice, `Amount must not exceed NPR ${projectProposalSetting.maxPrice}`)
})

// Define base schema that all payment types must satisfy
const baseSchema = z.object({
  paymentType: z.enum(['hourly', 'milestoneBased', 'projectBased']),
  message: z.string().min(5, 'Message is required').max(1000, 'Message cannot exceed 1000 characters')
})

// Define schemas for each payment type with price validation
const hourlySchema = baseSchema.extend({
  paymentType: z.literal('hourly'),
  hourlyRate: z.coerce
    .number()
    .min(projectProposalSetting.minPrice, `Hourly rate must be at least NPR ${projectProposalSetting.minPrice}`)
    .max(
      projectProposalSetting.maxPrice,
      `The maximum allowed amount is NPR ${projectProposalSetting.maxPrice}. For larger projects, please consider using the milestone payment option.`
    )
})

const projectBasedSchema = baseSchema.extend({
  paymentType: z.literal('projectBased'),
  projectAmount: z.coerce
    .number()
    .min(projectProposalSetting.minPrice, `Project amount must be at least NPR ${projectProposalSetting.minPrice}`)
    .max(
      projectProposalSetting.maxPrice,
      `The maximum allowed amount is NPR ${projectProposalSetting.maxPrice}. For larger projects, please consider using the milestone payment option.`
    ),
  deadline: z.preprocess(
    arg => {
      if (typeof arg === 'string' || arg instanceof Date) return new Date(arg)
      return arg
    },
    z.date({
      required_error: 'Project submission date is required',
      invalid_type_error: 'Invalid project submission date'
    })
  )
})

const milestoneBasedSchema = baseSchema.extend({
  paymentType: z.literal('milestoneBased'),
  milestones: z
    .array(milestoneSchema)
    .min(1, 'At least one milestone is required')
    .superRefine((milestones, ctx) => {
      // Check for duplicate dates
      const dateMap = new Map()
      milestones.forEach((milestone, index) => {
        if (!milestone.date) return

        const dateString = milestone.date.toISOString()
        if (dateMap.has(dateString)) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: 'Milestone dates must be unique',
            path: [`milestones.${index}.date`]
          })
        } else {
          dateMap.set(dateString, true)
        }
      })
    })
})

// Combined schema using discriminated union
const formSchema = z.discriminatedUnion('paymentType', [hourlySchema, projectBasedSchema, milestoneBasedSchema])

interface EditProposalModalProps {
  isOpen: boolean
  id: string
  onClose: () => void
  onSave: (data: any) => void
  initialData: {
    paymentType?: 'hourly' | 'milestoneBased' | 'projectBased'
    fixedAmount?: string
    minAmount?: string
    maxAmount?: string
    projectAmount?: string
    milestones?: Milestone[]
    message: string
    deadline?: string
  }
}

export default function EditProposalModal({ isOpen, onClose, onSave, initialData, id }: EditProposalModalProps) {
  const mappedPaymentType = initialData.paymentType || 'hourly'
  const [updateProposal] = useUpdateProjectProposalMutation()

  const canSwitchTabs = mappedPaymentType !== 'hourly'
  const [activeTab, setActiveTab] = useState(mappedPaymentType)

  // Initialize the form with React Hook Form
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    mode: 'onChange',
    defaultValues: {
      paymentType: mappedPaymentType,
      message: initialData.message || '',
      ...(mappedPaymentType === 'hourly'
        ? {
            hourlyRate: initialData.maxAmount ? Number(initialData.maxAmount) : undefined
          }
        : {}),
      ...(mappedPaymentType === 'projectBased'
        ? {
            projectAmount: initialData.projectAmount
              ? Number(initialData.projectAmount)
              : initialData.fixedAmount
                ? Number(initialData.fixedAmount)
                : undefined,
            deadline: initialData.deadline ? new Date(initialData.deadline.replace('Z', '')) : new Date()
          }
        : {}),
      ...(mappedPaymentType === 'milestoneBased'
        ? {
            milestones:
              initialData.milestones && initialData.milestones.length > 0
                ? initialData.milestones.map(m => ({
                    ...m,
                    date: m.date ? new Date(m.date.replace('Z', '')) : undefined
                  }))
                : [{ title: 'Milestone 1', date: undefined, amount: projectProposalSetting.minPrice }]
          }
        : {})
    }
  })

  // Use fieldArray to handle dynamic milestone fields
  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: 'milestones'
  })

  // Get form state and watch paymentType
  const { formState, watch, setValue } = form
  const paymentType = watch('paymentType')
  const milestones = watch('milestones')

  // Handle tab changes
  const handleTabChange = (newTab: 'hourly' | 'milestoneBased' | 'projectBased') => {
    if (!canSwitchTabs && newTab !== 'hourly') return // Don't allow switching if hourly
    setActiveTab(newTab)
    setValue('paymentType', newTab)
  }

  // Handle form submission
  const onSubmit = async (data: z.infer<typeof formSchema>) => {
    const updatedData: any = { paymentType: data.paymentType, message: data.message }

    switch (data.paymentType) {
      case 'hourly':
        updatedData.amount = Number(data.hourlyRate)
        break
      case 'projectBased':
        updatedData.amount = Number(data.projectAmount)
        if (data.deadline) {
          const dateObj = new Date(data.deadline)
          const endOfDate = new Date(Date.UTC(dateObj.getFullYear(), dateObj.getMonth(), dateObj.getDate(), 23, 59, 59, 999))
          updatedData.deadline = endOfDate.toISOString()
        }
        break
      case 'milestoneBased':
        updatedData.milestones = data.milestones.map(milestone => {
          if (!milestone.date) return milestone

          const dateObj = new Date(milestone.date)
          const endOfDate = new Date(Date.UTC(dateObj.getFullYear(), dateObj.getMonth(), dateObj.getDate(), 23, 59, 59, 999))
          return {
            ...milestone,
            date: endOfDate.toISOString()
          }
        })
        updatedData.amount = Number(data.milestones.reduce((total, milestone) => total + milestone.amount, 0))
        break
    }

    try {
      await updateProposal({ id: id, data: updatedData })
        .unwrap()
        .then(res => {
          toast.success('Proposal updated successfully')
          onClose()
        })
    } catch (error) {
      toast.error('Failed to update proposal. Please try again.')
      console.error('Error updating proposal:', error)
    }
  }

  // Add a new empty milestone
  const addMilestone = () => {
    // Find the next available date (7 days after the last milestone or today if no milestones)
    let nextDate = new Date()
    if (milestones && milestones.length > 0) {
      const lastMilestone = milestones[milestones.length - 1]
      if (lastMilestone.date) {
        nextDate = new Date(lastMilestone.date)
        nextDate.setDate(nextDate.getDate() + 7)
      }
    }

    append({ title: `Milestone ${fields.length + 1}`, date: nextDate, amount: projectProposalSetting.minPrice })
  }

  // Calculate total for milestones
  const totalMilestoneAmount = milestones?.reduce((total, milestone) => Number(total) + (Number(milestone.amount) || 0), 0) || 0

  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent className="mt-5 w-full overflow-y-auto px-2 sm:max-w-2xl">
        <SheetHeader className="space-y-4 pb-6">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3 px-2">
              <div>
                {/* edit proposal component */}
                <SheetTitle className="text-left text-xl font-semibold">Edit Contracts</SheetTitle>
                <p className="text-muted-foreground mt-1 text-sm">Update your proposal details and pricing structure</p>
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

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <Card>
              <CardHeader className="p-2 pb-4 sm:p-6">
                <CardTitle className="flex items-center gap-2 text-lg">Payment Structure</CardTitle>
              </CardHeader>
              <CardContent className="p-2 sm:p-6">
                <Tabs value={activeTab} onValueChange={value => handleTabChange(value as 'hourly' | 'milestoneBased' | 'projectBased')}>
                  <TabsList className="mb-6 grid w-full grid-cols-2">
                    {!canSwitchTabs ? (
                      <TabsTrigger value="hourly" className="col-span-2 flex items-center gap-2">
                        <Clock className="h-4 w-4" />
                        Hourly Rate
                      </TabsTrigger>
                    ) : (
                      <>
                        <TabsTrigger value="projectBased" className="flex items-center gap-2">
                          <Target className="h-4 w-4" />
                          Fixed Price
                        </TabsTrigger>
                        <TabsTrigger value="milestoneBased" className="flex items-center gap-2">
                          <Plus className="h-4 w-4" />
                          Milestones
                        </TabsTrigger>
                      </>
                    )}
                  </TabsList>

                  {activeTab === 'hourly' && (
                    <TabsContent value="hourly" className="space-y-4">
                      <FormField
                        control={form.control}
                        name="hourlyRate"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-base font-semibold text-black">Hourly Rate (NPR)</FormLabel>
                            <FormControl>
                              <div className="relative">
                                <div className="absolute top-1/2 left-3 -translate-y-1/2 transform font-semibold text-gray-500">NPR</div>
                                <Input
                                  type="number"
                                  min={projectProposalSetting.minPrice}
                                  max={projectProposalSetting.maxPrice}
                                  {...field}
                                  onChange={e => field.onChange(e.target.value ? Number(e.target.value) : undefined)}
                                  className="pl-12 text-lg font-semibold"
                                  placeholder={`${projectProposalSetting.minPrice}`}
                                />
                              </div>
                            </FormControl>
                            <FormMessage />
                            <p className="mt-1 text-xs text-gray-500">
                              Set your hourly rate between NPR {projectProposalSetting.minPrice.toLocaleString()} - NPR{' '}
                              {projectProposalSetting.maxPrice.toLocaleString()}
                            </p>
                          </FormItem>
                        )}
                      />
                    </TabsContent>
                  )}

                  {activeTab === 'projectBased' && (
                    <TabsContent value="projectBased" className="space-y-4">
                      <div className="space-y-1">
                        <InputField
                          name="projectAmount"
                          label="Fixed Project Amount (NPR)"
                          type="number"
                          className="text-base font-semibold"
                          iconClass="top-1/2 -translate-y-1/2"
                          inputClass="ps-12"
                          icon={<div className="font-semibold text-gray-500">NPR</div>}
                        />
                        <p className="text-xs text-gray-500">
                          Set your project price between NPR {projectProposalSetting.minPrice.toLocaleString()} - NPR{' '}
                          {projectProposalSetting.maxPrice.toLocaleString()}
                        </p>
                      </div>

                      <InputField name="deadline" label="Submission Date" type="datetime" />
                    </TabsContent>
                  )}

                  {activeTab === 'milestoneBased' && (
                    <TabsContent value="milestoneBased" className="space-y-6">
                      <div className="space-y-4">
                        {fields.map((field, index) => (
                          <Card key={field.id} className="border border-gray-200 transition-colors hover:border-gray-300">
                            <CardContent className="p-4">
                              <div className="space-y-4">
                                <div className="flex items-center justify-between">
                                  <Badge variant="secondary" className="text-xs">
                                    Milestone {index + 1}
                                  </Badge>
                                  <Button
                                    type="button"
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => remove(index)}
                                    disabled={fields.length <= 1}
                                    className="text-red-500 hover:bg-red-50 hover:text-red-700"
                                  >
                                    <Trash2 className="h-4 w-4" />
                                  </Button>
                                </div>

                                <FormField
                                  control={form.control}
                                  name={`milestones.${index}.title`}
                                  render={({ field }) => (
                                    <FormItem>
                                      <FormLabel className="text-sm font-medium text-black">Description</FormLabel>
                                      <FormControl>
                                        <Input {...field} placeholder="Describe this milestone..." className="font-medium" />
                                      </FormControl>
                                      <FormMessage />
                                    </FormItem>
                                  )}
                                />

                                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                  <FormField
                                    control={form.control}
                                    name={`milestones.${index}.date`}
                                    render={({ field }) => (
                                      <FormItem>
                                        <FormLabel className="text-sm font-medium text-black">Due Date</FormLabel>
                                        <Popover>
                                          <PopoverTrigger asChild>
                                            <FormControl>
                                              <Button
                                                variant="outline"
                                                className="w-full justify-start bg-transparent text-left font-normal"
                                              >
                                                <CalendarIcon className="mr-2 h-4 w-4" />
                                                {field.value ? format(field.value, 'PPP') : 'Select date'}
                                              </Button>
                                            </FormControl>
                                          </PopoverTrigger>
                                          <PopoverContent className="w-auto p-0" align="start">
                                            <Calendar
                                              mode="single"
                                              selected={field.value}
                                              onSelect={field.onChange}
                                              initialFocus
                                              defaultMonth={field.value ? new Date(field.value) : new Date()}
                                              key={field.value ? field.value.toString() : 'no-date'}
                                              disabled={date => {
                                                // Disable past dates
                                                if (date.getTime() < new Date().setHours(0, 0, 0, 0)) return true
                                                // Disable dates that are already used in other milestones
                                                if (milestones) {
                                                  const dateString = date.toISOString()
                                                  // Check if date is already used in other milestones
                                                  const isDateUsed = milestones.some(
                                                    (m, i) => i !== index && m.date && m.date.toISOString() === dateString
                                                  )
                                                  if (isDateUsed) return true
                                                  // For milestones after the first one, ensure the date is after all previous milestones
                                                  if (index > 0) {
                                                    for (let i = 0; i < index; i++) {
                                                      if (milestones[i].date && date < milestones[i].date) {
                                                        return true // Disable if date is earlier than any previous milestone
                                                      }
                                                    }
                                                  }
                                                  // For milestones before the last one, ensure the date is before all subsequent milestones
                                                  if (index < milestones.length - 1) {
                                                    for (let i = index + 1; i < milestones.length; i++) {
                                                      if (milestones[i].date && date > milestones[i].date) {
                                                        return true // Disable if date is later than any subsequent milestone
                                                      }
                                                    }
                                                  }
                                                }
                                                return false
                                              }}
                                            />
                                          </PopoverContent>
                                        </Popover>
                                        <FormMessage />
                                      </FormItem>
                                    )}
                                  />

                                  <FormField
                                    control={form.control}
                                    name={`milestones.${index}.amount`}
                                    render={({ field }) => (
                                      <FormItem>
                                        <FormLabel className="text-sm font-medium text-black">Amount (NPR)</FormLabel>
                                        <FormControl>
                                          <div className="relative">
                                            <div className="absolute top-1/2 left-3 -translate-y-1/2 transform text-sm font-medium text-gray-500">
                                              NPR
                                            </div>
                                            <Input
                                              type="number"
                                              min={projectProposalSetting.minPrice}
                                              max={projectProposalSetting.maxPrice}
                                              {...field}
                                              onChange={e => field.onChange(Number(e.target.value))}
                                              placeholder={`${projectProposalSetting.minPrice}`}
                                              className="pl-12 font-semibold"
                                            />
                                          </div>
                                        </FormControl>
                                        <FormMessage />
                                      </FormItem>
                                    )}
                                  />
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        ))}

                        {(form.watch('milestones')?.length ?? 0) < 10 && (
                          <Button
                            type="button"
                            variant="outline"
                            onClick={addMilestone}
                            className="w-full border-2 border-dashed bg-transparent py-6 hover:bg-gray-50 hover:text-black"
                          >
                            <Plus className="mr-2 h-4 w-4" />
                            Add Another Milestone
                          </Button>
                        )}

                        {totalMilestoneAmount > 0 && (
                          <Card className="border-blue-200 bg-blue-50">
                            <CardContent className="p-4">
                              <div className="flex items-center justify-between">
                                <span className="font-medium text-blue-900">Total Project Value:</span>
                                <span className="text-xl font-bold text-blue-900">NPR {totalMilestoneAmount.toLocaleString()}</span>
                              </div>
                            </CardContent>
                          </Card>
                        )}
                      </div>
                    </TabsContent>
                  )}
                </Tabs>
              </CardContent>
            </Card>

            <Separator />
            {/* <CardContent className="p-2 sm:p-2">
              <h2 className="font-semibold text-[#3F3F46]">{user?.isTopRated ? subscriptionUser?.usageLimits.platformFeeForTopSeller : subscriptionUser?.usageLimits.platformFee || 0}% Freelancer Charge Fee</h2>
            </CardContent>
            <Separator /> */}

            <Card>
              <CardHeader className="p-2 pb-2 sm:p-2">
                <CardTitle className="text-lg">Cover Letter</CardTitle>
              </CardHeader>
              <CardContent className="p-2 sm:p-2">
                <FormField
                  control={form.control}
                  name="message"
                  render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <Textarea
                          {...field}
                          onChange={e => field.onChange(e.target.value || '')}
                          placeholder="Add any additional details about your proposal..."
                          className="min-h-[100px] resize-none"
                        />
                      </FormControl>
                      <FormMessage />
                      <p className="mt-1 text-xs text-gray-500">Share any additional information that might help your proposal stand out</p>
                    </FormItem>
                  )}
                />
              </CardContent>
            </Card>

            <div className="flex flex-col-reverse gap-3 pt-6 sm:flex-row sm:justify-end">
              <Button type="button" variant="outline" onClick={onClose} className="w-full bg-transparent sm:w-auto">
                Cancel
              </Button>
              <Button type="submit" disabled={!formState.isValid || formState.isSubmitting}>
                {formState.isSubmitting ? 'Saving...' : 'Save Changes'}
              </Button>
            </div>
          </form>
        </Form>
      </SheetContent>
    </Sheet>
  )
}
