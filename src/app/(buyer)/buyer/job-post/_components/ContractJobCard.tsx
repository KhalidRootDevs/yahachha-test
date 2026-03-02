'use client'

import VerificationMessage from '@/app/(auth)/verification/VerificationMessage'
import CustomModal from '@/components/custom/CustomModal'
import { projectProposalSetting } from '@/components/forms/utils_min_max'
import DeleteConfirmationDialog from '@/components/shared/delete-certificate-dialog'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { GetSettings } from '@/lib/getSettingsData'
import { useProjectActions } from '@/lib/jobPostViewFunction'
import { cn, formatCurrency, formatRangeCurrency, showContractAction } from '@/lib/utils'
import { RootState } from '@/store'
import { useDeleteProjectMutation } from '@/store/features/project/projectApi'
import { useGetSettingsPublicQuery } from '@/store/features/settings/settingsApi'
import { IProjectBoost } from '@/types'
import { buildImagePath } from '@/utils/buildImagePath'
import { addDays, addMonths, addWeeks } from 'date-fns'
import { BarChart3, CheckCircle2, CreditCard, Lightbulb, MoreVertical, PencilRuler, Timer, Trash2, Zap } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import type React from 'react'
import { useEffect, useState } from 'react'
import { useSelector } from 'react-redux'
import ActiveStatusSwitcher from './active-status-switcher'
import CompleteProjectModal from './complete-project-modal'

interface userInfo {
  id: string
  name: string
  bio: string
  avatar: string
}

interface boosted {
  boostAmount: number
  boosted: boolean
  projectBoost: IProjectBoost | null
}

interface IAnalyticsData {
  click: {
    total: number
    avgPerDay: number
    todayCount: number
    yesterdayCount: number
    percentChange: number
    bestDay: {
      date: string
      count: number
    }
    duration: number
  }
  view: {
    total: number
    avgPerDay: number
    todayCount: number
    yesterdayCount: number
    percentChange: number
    bestDay: {
      date: string
      count: number
    }
    duration: number
  }
}

interface JobCardProps {
  isContractView?: boolean
  id: string
  title: string
  createdAt?: string
  closedDate?: string
  status:
    | 'pending_verification'
    | 'denied'
    | 'draft'
    | 'published'
    | 'ongoing'
    | 'completed'
    | 'active'
    | 'ended'
    | 'deleted'
    | 'unpublished'
    | 'deadline_exceeded'
  paymentType: 'fixed' | 'hourly' | 'milestoneBased' | 'projectBased' // milestoneBased, projectBased, fixed this price amount get in fixedAmount fild
  connections?: []
  fixedAmount?: number
  maxAmount?: number
  minAmount?: number
  proposal?: number
  messages?: number
  hired?: number
  isEdited?: boolean
  redirectUrl?: string
  userInformation?: userInfo
  boostInformation?: boosted
  boostSection?: boolean
  analytics?: IAnalyticsData
  isProjectClose?: boolean
}
export default function ContractJobCard({
  isContractView = false,
  id,
  title,
  createdAt,
  closedDate,
  messages,
  status,
  fixedAmount,
  maxAmount,
  minAmount,
  proposal,
  hired,
  isEdited = true,
  redirectUrl,
  userInformation,
  boostInformation,
  boostSection = false,
  analytics,
  paymentType,
  isProjectClose = false
}: JobCardProps) {
  const [verificationModal, setVerificationModal] = useState(false)
  const { user }: any = useSelector((state: RootState) => state?.auth)
  const [deletePost] = useDeleteProjectMutation()
  const { handleActionClick, handleDelete, confirmDelete, isDeleteDialogOpen, setIsDeleteDialogOpen } = useProjectActions()
  const [openCompleteProjectModal, setOpenCompleteProjectModal] = useState(false)
  const router = useRouter()

  const generatePriceText: any = () => {
    if (paymentType === 'fixed' || paymentType == 'milestoneBased' || paymentType === 'projectBased') {
      return formatCurrency(fixedAmount)
    }
    if (paymentType === 'hourly') {
      return formatRangeCurrency(minAmount, maxAmount)
    }
    return formatCurrency(0)
  }
  return (
    <div className="relative my-3 rounded-lg border border-gray-100 bg-white p-6 shadow-sm transition-all hover:shadow-md lg:pr-20">
      {/* Main grid container */}

      <div key={id}>
        <div>
          <div
            onClick={e => router.push(redirectUrl || `job-post-details/${id}`)}
            className="grid cursor-pointer grid-cols-1 items-center gap-4 lg:grid-cols-12"
          >
            {/* Job Info - takes 4 columns on medium screens and above */}
            <div className={`space-y-1 ${isContractView ? 'md:col-span-5' : 'md:col-span-4'} `}>
              <h2 className="pr-5 text-lg font-medium text-gray-800 md:pr-0 md:text-xl">{title}</h2>
              <div className="space-y-1 text-sm text-gray-500">
                <p className="flex items-center justify-start gap-1">
                  {createdAt ? (
                    <>
                      <Timer className="h-4 w-4 text-blue-600" />
                      <span className="font-medium text-gray-600">
                        {createdAt ? formatTimeAgo(createdAt) : 'Created date not available'}
                      </span>
                    </>
                  ) : (
                    'Created date not available'
                  )}
                </p>
                <p className="flex items-center justify-start gap-1">
                  <CreditCard className="h-4 w-4 text-green-600" />
                  <span className="text-base font-semibold text-gray-900">{generatePriceText()}</span>
                </p>
              </div>
            </div>
            {/* Status - takes 3 columns on medium screens and above */}
            <div className={`${isContractView ? 'md:col-span-3' : 'md:col-span-3'} -mt-1 space-y-4`}>
              <div className={`flex items-center justify-start text-sm md:justify-start md:text-base`}>
                <Lightbulb className="mr-2.5 h-5 w-5 text-gray-500" />
                <span className="mr-1.5 text-gray-700">Status:</span>
                <span
                  className={cn(
                    'text-primary rounded-sm bg-[#F0F5FA] px-2 font-medium capitalize',
                    status === 'draft' && 'bg-yellow-300 text-white',
                    status === 'deadline_exceeded' && 'bg-[#E82F2F] text-white'
                  )}
                >
                  {status === 'active'
                    ? 'Ongoing'
                    : status === 'ended'
                      ? 'Completed'
                      : status === 'deadline_exceeded'
                        ? 'Missed Deadline'
                        : status === 'pending_verification'
                          ? 'Pending Approval'
                          : status === 'deleted'
                            ? 'Closed'
                            : status || ''}
                </span>
              </div>
              {(status === 'published' || status === 'unpublished') && <ActiveStatusSwitcher id={id} status={status} />}
            </div>

            {/* Stats - takes 4 columns on medium screens and above */}
            {!isContractView && showContractAction.includes(status || '') && (
              <div className="grid grid-cols-3 gap-2 pb-2 md:col-span-4 md:pb-5">
                <div className="rounded-lg bg-gray-50 p-3 text-center">
                  <p className="text-2xl font-semibold text-teal-700">{proposal || 0}</p>
                  <p className="text-sm text-gray-500">Proposals</p>
                </div>
                <div className="rounded-lg bg-gray-50 p-3 text-center">
                  <p className="text-2xl font-semibold text-teal-700">{messages || 0}</p>
                  <p className="text-sm text-gray-500">Messages</p>
                </div>
                <div className="rounded-lg bg-gray-50 p-3 text-center">
                  <p className="text-2xl font-semibold text-teal-700">{hired || 0}</p>
                  <p className="text-sm text-gray-500">Hired</p>
                </div>
              </div>
            )}
            {userInformation?.name !== undefined && isContractView ? (
              <div className={` ${isContractView ? 'md:col-span-4' : 'md:col-span-3'}`}>
                <div className={`flex items-center gap-2`}>
                  <Avatar className="size-10 bg-transparent sm:size-12">
                    <AvatarImage
                      src={buildImagePath(userInformation?.avatar) || '/placeholder.svg'}
                      alt={userInformation?.name ? userInformation.name : ''}
                    />
                    <AvatarFallback className="bg-primary/10 text-primary text-lg">
                      {userInformation?.name ? userInformation.name?.charAt?.(0).toUpperCase() : ''}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <h3 className="font-medium wrap-break-word break-all">{userInformation?.name}</h3>
                    {userInformation?.bio && <p className="text-sm wrap-break-word break-all text-gray-600">{userInformation?.bio}</p>}
                  </div>
                </div>
              </div>
            ) : (
              <></>
            )}
          </div>

          {/* Action Menu - Positioned absolutely in the top right */}

          {!isProjectClose && !['deleted', 'pending_verification'].includes(status!) && (
            <div className={cn('absolute top-[37%] right-4 md:right-6', boostSection && 'top-10')} onClick={e => e.stopPropagation()}>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="size-8 rounded-full bg-gray-100 hover:bg-gray-200 md:size-10">
                    <MoreVertical className="h-5 w-5 text-gray-600" />
                    <span className="sr-only">Open menu</span>
                  </Button>
                </DropdownMenuTrigger>

                <DropdownMenuContent align="end" className="rounded-lg border border-gray-200 bg-white shadow-lg">
                  {!isEdited ? (
                    <DropdownMenuItem
                      onClick={() => {
                        setOpenCompleteProjectModal(true)
                      }}
                    >
                      <CheckCircle2 className="h-6 w-6 text-green-600" />
                      Close Project
                    </DropdownMenuItem>
                  ) : (
                    <>
                      <DropdownMenuItem onClick={e => handleActionClick(e, 'edit', id)}>
                        <PencilRuler className="mr-2 h-4 w-4 text-blue-500" />
                        Edit
                      </DropdownMenuItem>

                      {status === 'draft' || status === 'unpublished' ? (
                        <DropdownMenuItem
                          onClick={e => {
                            if (!user?.verified && !user.user?.phoneVerified) {
                              setVerificationModal(true)
                              return
                            }
                            handleActionClick(e, 'publish', id)
                          }}
                        >
                          <Lightbulb className="mr-2 h-4 w-4 text-green-500" />
                          Publish
                        </DropdownMenuItem>
                      ) : (
                        <DropdownMenuItem onClick={e => handleActionClick(e, 'draft', id)}>
                          <Lightbulb className="mr-2 h-4 w-4 text-yellow-500" />
                          Draft
                        </DropdownMenuItem>
                      )}

                      <DropdownMenuItem onClick={handleDelete}>
                        <Trash2 className="mr-2 h-4 w-4 text-red-500" />
                        Delete
                      </DropdownMenuItem>
                    </>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          )}
        </div>
      </div>

      {/* Analytics Section - Only show when boostInformation is true */}
      {boostInformation?.boosted && analytics && <AnalyticsSection analyticsData={analytics} />}

      <BoostJobPost
        isRejected={boostInformation?.boosted === false && boostInformation?.projectBoost !== null}
        status={status}
        projectName={title}
        projectId={id}
        boostInformation={boostInformation}
      />

      {/* Complete Project Modal */}
      <CompleteProjectModal projectId={id} isOpen={openCompleteProjectModal} onClose={() => setOpenCompleteProjectModal(false)} />

      <DeleteConfirmationDialog
        isOpen={isDeleteDialogOpen}
        heading="Job Post"
        onClose={() => setIsDeleteDialogOpen(false)}
        successMassage="Job post deleted successfully"
        errorMassage="Failed to delete Job post"
        id={id}
        deleteMutation={deletePost}
        title={title}
      />

      <VerificationMessage open={verificationModal} onClose={() => setVerificationModal(false)} userType={user?.user?.role?.name} />
    </div>
  )
}

const AnalyticsSection = ({ analyticsData }: { analyticsData: IAnalyticsData }) => {
  const getPerformanceMetrics = (todayCount: number, bestDayCount: number) => {
    const todayPerformance = bestDayCount > 0 ? (todayCount / bestDayCount) * 100 : 0

    if (todayCount === 0) {
      return {
        text: 'No activity today',
        color: 'text-gray-500',
        bgColor: 'bg-gray-100',
        percentage: 0,
        status: 'inactive'
      }
    }

    if (todayPerformance >= 80) {
      return {
        text: 'Excellent Performance',
        color: 'text-emerald-600',
        bgColor: 'bg-emerald-50',
        percentage: todayPerformance,
        status: 'excellent'
      }
    }

    if (todayPerformance >= 50) {
      return {
        text: 'Good Performance',
        color: 'text-blue-600',
        bgColor: 'bg-blue-50',
        percentage: todayPerformance,
        status: 'good'
      }
    }

    return {
      text: 'Needs Attention',
      color: 'text-amber-600',
      bgColor: 'bg-amber-50',
      percentage: todayPerformance,
      status: 'low'
    }
  }

  const clickPerformance = getPerformanceMetrics(analyticsData.click.todayCount, analyticsData.click.bestDay.count)
  const viewPerformance = getPerformanceMetrics(analyticsData.view.todayCount, analyticsData.view.bestDay.count)

  const getGrowthIndicator = (percentChange: number) => {
    if (percentChange > 0) return `+${percentChange.toFixed(1)}%`
    if (percentChange < 0) return `${percentChange.toFixed(1)}%`
    return '0%'
  }

  return (
    <div className="mt-4 overflow-hidden rounded-xl border border-gray-200/60 bg-linear-to-br from-white via-gray-50/30 to-blue-50/20 shadow-sm">
      {/* Premium Header */}
      <div className="border-b border-gray-100 bg-white/60 px-5 py-4 backdrop-blur-sm">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-linear-to-br from-blue-500 to-indigo-600 shadow-sm">
              <BarChart3 className="h-4 w-4 text-white" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">Analytics</h3>
            </div>
          </div>
        </div>
      </div>

      {/* Premium Metrics */}
      {/* Combined Metrics */}
      <div className="p-5">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {/* Total Views & Clicks */}
          <div className="group relative overflow-hidden rounded-lg border border-gray-100 bg-white p-4 shadow-sm transition-all hover:shadow-md">
            <div className="absolute inset-0 bg-linear-to-br from-blue-500/5 to-transparent opacity-0 transition-opacity group-hover:opacity-100"></div>
            <div className="relative">
              <div className="mb-3 flex items-center justify-between">
                <div className="flex h-6 w-6 items-center justify-center rounded bg-blue-100">
                  <div className="h-2 w-2 rounded-full bg-blue-500"></div>
                </div>
                <div className="text-xs text-gray-500">📊</div>
              </div>

              {/* Views */}
              <div className="mb-3">
                <div className="flex items-center justify-between">
                  <p className="text-xl font-bold text-gray-900">{analyticsData.view.total.toLocaleString()}</p>
                  <span className={`text-xs font-medium ${analyticsData.view.percentChange >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {getGrowthIndicator(analyticsData.view.percentChange)}
                  </span>
                </div>
                <p className="text-xs text-gray-600">Total Views</p>
              </div>

              {/* Clicks */}
              <div>
                <div className="flex items-center justify-between">
                  <p className="text-xl font-bold text-gray-900">{analyticsData.click.total.toLocaleString()}</p>
                  <span className={`text-xs font-medium ${analyticsData.click.percentChange >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {getGrowthIndicator(analyticsData.click.percentChange)}
                  </span>
                </div>
                <p className="text-xs text-gray-600">Total Clicks</p>
              </div>
            </div>
          </div>

          {/* Today's Performance */}
          <div className="group relative overflow-hidden rounded-lg border border-gray-100 bg-white p-4 shadow-sm transition-all hover:shadow-md">
            <div className="absolute inset-0 bg-linear-to-br from-emerald-500/5 to-transparent opacity-0 transition-opacity group-hover:opacity-100"></div>
            <div className="relative">
              <div className="mb-3 flex items-center justify-between">
                <div className="flex h-6 w-6 items-center justify-center rounded bg-emerald-100">
                  <div className="h-2 w-2 rounded-full bg-emerald-500"></div>
                </div>
                <div className="text-xs text-gray-500">📈</div>
              </div>

              {/* Today's Views */}
              <div className="mb-3">
                <div className="flex items-center justify-between">
                  <p className="text-xl font-bold text-gray-900">{analyticsData.view.todayCount}</p>
                  <div className={`rounded-full px-2 py-0.5 text-xs font-medium ${viewPerformance.bgColor} ${viewPerformance.color}`}>
                    {viewPerformance.percentage > 0 ? `${Math.round(viewPerformance.percentage)}%` : '0%'}
                  </div>
                </div>
                <p className="text-xs text-gray-600">Today's Views</p>
              </div>

              {/* Today's Clicks */}
              <div>
                <div className="flex items-center justify-between">
                  <p className="text-xl font-bold text-gray-900">{analyticsData.click.todayCount}</p>
                  <div className={`rounded-full px-2 py-0.5 text-xs font-medium ${clickPerformance.bgColor} ${clickPerformance.color}`}>
                    {clickPerformance.percentage > 0 ? `${Math.round(clickPerformance.percentage)}%` : '0%'}
                  </div>
                </div>
                <p className="text-xs text-gray-600">Today's Clicks</p>
              </div>
            </div>
          </div>

          {/* Best Day Performance */}
          <div className="group relative overflow-hidden rounded-lg border border-gray-100 bg-white p-4 shadow-sm transition-all hover:shadow-md">
            <div className="absolute inset-0 bg-linear-to-br from-amber-500/5 to-transparent opacity-0 transition-opacity group-hover:opacity-100"></div>
            <div className="relative">
              <div className="mb-3 flex items-center justify-between">
                <div className="flex h-6 w-6 items-center justify-center rounded bg-amber-100">
                  <div className="h-2 w-2 rounded-full bg-amber-500"></div>
                </div>
                <div className="text-xs text-gray-500">🏆</div>
              </div>

              {/* Best Views Day */}
              <div className="mb-3">
                <p className="text-xl font-bold text-gray-900">{analyticsData.view.bestDay.count}</p>
                <p className="text-xs text-gray-600">Peak Views</p>
                {analyticsData.view.bestDay.date && <p className="text-xs text-gray-500">{formatDate(analyticsData.view.bestDay.date)}</p>}
              </div>

              {/* Best Clicks Day */}
              <div>
                <p className="text-xl font-bold text-gray-900">{analyticsData.click.bestDay.count}</p>
                <p className="text-xs text-gray-600">Peak Clicks</p>
                {analyticsData.click.bestDay.date && (
                  <p className="text-xs text-gray-500">{formatDate(analyticsData.click.bestDay.date)}</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

const BoostJobPost = ({
  projectName,
  projectId,
  boostInformation,
  status,
  isRejected = false
}: {
  projectName: string
  projectId: string
  boostInformation?: boosted
  status?: string
  isRejected?: boolean
}) => {
  const { data: settingsData } = useGetSettingsPublicQuery({}, { refetchOnReconnect: true })

  const minBoostAmount = Number(settingsData?.boostMinAmount ?? GetSettings()?.boostMinAmount)
  const [jobBoostModal, setJobBoostModal] = useState(false)
  const [budget, setBudget] = useState(minBoostAmount ?? '')
  const [budgetError, setBudgetError] = useState('')
  const [duration, setDuration] = useState<string>('1 Day')
  const [actualDuration, setActualDuration] = useState<number>(0)
  const startDate = new Date()
  let endDate = new Date()

  switch (duration) {
    case '1 Day':
      endDate = addDays(startDate, 1)
      break
    case '3 Day':
      endDate = addDays(startDate, 3)
      break
    case '1 Week':
      endDate = addWeeks(startDate, 1)
      break
    case '1 Month':
      endDate = addMonths(startDate, 1)
      break
  }

  useEffect(() => {
    const diffMs = endDate.getTime() - startDate.getTime()
    const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24))
    setActualDuration(diffDays)
  }, [startDate, endDate])

  const handleBudgetChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value
    setBudget(Number(value))
    // Clear error when user starts typing
    if (budgetError) {
      setBudgetError('')
    }
    // Validate budget on blur or when value is complete
    if (value !== '') {
      const numValue = Number.parseInt(value)
      if (isNaN(numValue)) {
        setBudgetError('Please enter a valid number')
      } else if (numValue < minBoostAmount) {
        setBudgetError(`Budget must be at least ${minBoostAmount}`)
      } else if (numValue > 50000) {
        setBudgetError(`Budget cannot exceed 50,000`)
      }
    }
  }

  return (
    <>
      <div className="mt-2">
        {status == 'published' &&
          (!isRejected ? (
            <Button
              onClick={() => {
                if (!boostInformation?.boosted) setJobBoostModal(true)
              }}
              className={cn(
                'flex transform items-center gap-1 duration-300',
                boostInformation?.boosted
                  ? 'cursor-not-allowed bg-gray-200 text-gray-500'
                  : 'bg-linear-to-r from-[#02958A] to-[#96DDA5] text-black'
              )}
            >
              <Zap className="h-4 w-4" />
              {boostInformation?.boosted ? (
                <span className="flex items-center gap-1">
                  <span className="font-semibold text-green-700">Boosted</span>
                  <span className="ml-1 rounded bg-green-100 px-2 py-0.5 text-xs font-medium text-green-700">
                    NPR {boostInformation.projectBoost?.amount}
                  </span>
                </span>
              ) : (
                <span className="font-semibold text-white">Boost Job Post</span>
              )}
            </Button>
          ) : (
            <>
              <div className="relative w-fit rounded border border-red-400 bg-red-100 px-4 py-3 text-red-700">
                <strong className="font-semibold">Notice:</strong>
                <span className="ml-1 block sm:inline">Your Boost Job has been suspended.</span>
              </div>
            </>
          ))}
      </div>

      <CustomModal open={jobBoostModal} setOpen={setJobBoostModal} title="Boost Your Job Post">
        <div className="-mt-2 space-y-2">
          <Label htmlFor="project-title" className="text-sm font-medium">
            {projectName}
          </Label>
        </div>
        <div className="space-y-2">
          <Label htmlFor="budget" className="text-sm font-medium">
            Budget (NPR)
          </Label>
          <Input
            id="budget"
            type="number"
            placeholder="Enter budget amount"
            value={budget}
            onChange={handleBudgetChange}
            min={minBoostAmount}
            max={projectProposalSetting.maxPrice}
            className={`mt-1 w-full ${budgetError ? 'border-red-500 focus:border-red-500 focus:ring-red-500' : ''}`}
            required
          />
          {budgetError ? (
            <p className="text-xs text-red-500">{budgetError}</p>
          ) : (
            <p className="text-muted-foreground text-xs">Minimum: {minBoostAmount} • Maximum: 50,000</p>
          )}
        </div>

        <div className="space-y-2 pt-2">
          <label className="block font-medium">Boost Duration</label>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Button
              variant={duration === '1 Day' ? 'default' : 'outline'}
              onClick={() => setDuration('1 Day')}
              className="w-full"
              // disabled={disable}
            >
              1 Day
            </Button>
            <Button
              variant={duration === '3 Day' ? 'default' : 'outline'}
              onClick={() => setDuration('3 Day')}
              className="w-full"
              // disabled={disable}
            >
              3 Day
            </Button>
            <Button
              variant={duration === '1 Week' ? 'default' : 'outline'}
              onClick={() => setDuration('1 Week')}
              className="w-full"
              // disabled={disable}
            >
              1 Week
            </Button>
            <Button
              variant={duration === '1 Month' ? 'default' : 'outline'}
              onClick={() => setDuration('1 Month')}
              className="w-full"
              // disabled={disable}
            >
              1 Month
            </Button>
          </div>
        </div>
        <div className="flex justify-end gap-3 pt-4">
          <Button type="button" variant="outline" onClick={() => setJobBoostModal(false)} className="w-fit">
            Cancel
          </Button>
          {budgetError || !budget ? (
            <Button type="submit" className="bg-primary hover:bg-primary/90 flex-1" disabled={!!budgetError || !budget}>
              Boost Project
            </Button>
          ) : (
            <Link href={`/pay-now/boost-job/${projectId}?budget=${budget}&duration=${actualDuration}`}>
              <Button type="submit" className="bg-primary hover:bg-primary/90 flex-1">
                Boost Project
              </Button>
            </Link>
          )}
        </div>
      </CustomModal>
    </>
  )
}

const formatTimeAgo = (createdAt: string) => {
  const diff = new Date().getTime() - new Date(createdAt).getTime()
  const minutes = Math.floor(diff / (1000 * 60))
  const hours = Math.floor(diff / (1000 * 60 * 60))
  const days = Math.floor(diff / (1000 * 60 * 60 * 24))

  if (diff <= 0 || minutes <= 1) return 'Just now'
  if (days > 0) return `${days} day${days > 1 ? 's' : ''} ago`
  if (hours > 0) return `${hours} hour${hours > 1 ? 's' : ''} ago`
  return `${minutes} minute${minutes > 1 ? 's' : ''} ago`
}

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric'
  })
}
