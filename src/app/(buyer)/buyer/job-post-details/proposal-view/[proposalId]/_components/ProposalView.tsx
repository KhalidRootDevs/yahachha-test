'use client'
import JobCategoryCard from '@/app/(seller)/seller/profile/in-progress-job-details/_components/JobCategoryCard'
import { StatusBadge } from '@/components/status-badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { getCategoryAndSubCategoryNames } from '@/lib/utils'
import { buyerRoutes } from '@/routes/routes'
import { useAddChatMutation } from '@/store/features/chat/chatApi'
import { useUpdateProjectProposalMutation } from '@/store/features/proposal/projectProposalApi'
import { ICategory, IChat, Milestone } from '@/types'
import { buildImagePath } from '@/utils/buildImagePath'
import { proposal_seen } from '@/utils/socket-info/proposal_seen'
import { format } from 'date-fns'
import { Link2 } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import PaymentTermsForm from '../../../components/HireContact'

export interface ProposalDetailsProps {
  proposalId: string
  title: string
  status: 'active' | 'pending' | 'ended'
  shortlist: boolean
  description: string
  amount: string

  paymentDate?: string
  milestones: any
  paymentType: 'hourly' | 'milestoneBased' | 'projectBased'
  coverLetter: string
  userWithSellerInfo: {
    name: string
    bio: string
    avatarUrl: string
    id: string
  }
  connectionId: string // massage connection
  projectId: string // hire project id
  sellerId: string // hire seller id
  project: {
    category: ICategory
    subCategories: ICategory[]
  }
  deadline: string
}

export default function ProposalView({
  proposalId,
  title,
  status,
  shortlist,
  description,
  amount,
  project,
  paymentDate,
  milestones,
  paymentType,
  userWithSellerInfo,
  coverLetter,
  connectionId, // massage connection id
  projectId, // hire project id
  sellerId, // hire seller id
  deadline
}: ProposalDetailsProps) {
  const [viewDetails, setViewDetails] = useState<boolean>(false)
  const [readMore, setReadMore] = useState<boolean>(false)
  const [startChat] = useAddChatMutation()
  const { push } = useRouter()
  const [open, setOpen] = useState<boolean>(false)
  const [shortlistData, setShortlistData] = useState<boolean>(shortlist)
  const [UpdateProjectProposal, { isLoading }] = useUpdateProjectProposalMutation()

  // proposal as seen socket event emit
  useEffect(() => {
    if (!proposalId) return
    proposal_seen(proposalId)
  }, [proposalId])

  const handleChat = async (connectionId: string) => {
    if (!connectionId) {
      toast('Connection ID is required to start a chat.')
      return
    }

    try {
      const res: IChat = await startChat(connectionId).unwrap()

      if (!res.lastMessage) {
        // Store temporary chat for new conversations
        localStorage.setItem('tempChat', JSON.stringify(res))
        push(`/chat?id=${res.id}`)
      } else {
        push(`/chat?id=${res.id}`)
      }

      toast('Chat started successfully!')
    } catch (error: any) {
      console.error('Failed to start chat:', error)

      // More detailed error handling
      let errorMessage = 'Failed to start chat. Please try again.'

      if (error?.data?.message) {
        errorMessage = error.data.message
      } else if (error?.message) {
        errorMessage = error.message
      } else if (error?.status) {
        switch (error.status) {
          case 400:
            errorMessage = 'Invalid connection ID provided.'
            break
          case 401:
            errorMessage = 'You need to be logged in to start a chat.'
            break
          case 403:
            errorMessage = "You don't have permission to start this chat."
            break
          case 404:
            errorMessage = 'Connection not found.'
            break
          case 500:
            errorMessage = 'Server error. Please try again later.'
            break
          default:
            errorMessage = `Request failed with status ${error.status}`
        }
      }

      toast(errorMessage)
    }
  }

  async function shortlistFunction() {
    await UpdateProjectProposal({
      id: proposalId,
      data: {
        shortlist: !shortlistData
      }
    })
      .unwrap()
      .then((res: any) => {
        if (res) {
          // router.push('/seller/find-work')
          toast.success(`${!shortlistData ? 'Shortlisted add' : 'Shortlisted remove'}  successfully`)
          setShortlistData(!shortlistData)
        } else {
          toast.error('Something went wrong! Please try again later')
          // router.push('/seller/find-work')
        }
      })
      .catch(error => {
        // router.push('/seller/find-work')
        toast.error(error?.data?.message || 'Something went wrong! Please try again later')
      })
  }
  const MAX_PREVIEW_LENGTH = 200
  const categoryInfo = getCategoryAndSubCategoryNames(project as any)
  return (
    <div className="w-full font-sans">
      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        <div className="overflow-hidden md:col-span-2">
          <div className="rounded-lg border">
            {/* Job Header */}
            <div className="border-b p-6">
              <h1 className="mb-4 line-clamp-2 text-2xl font-bold text-gray-800">{title}</h1>

              <p className="mb-4 whitespace-pre-line text-gray-600">
                {viewDetails || description.length <= MAX_PREVIEW_LENGTH ? description : `${description.slice(0, MAX_PREVIEW_LENGTH)}...`}
              </p>

              {description.length > MAX_PREVIEW_LENGTH && (
                <span
                  className="flex cursor-pointer items-center gap-1 text-sm font-medium text-blue-500 underline"
                  onClick={() => setViewDetails(prev => !prev)}
                >
                  {viewDetails ? 'Hide Details' : 'View Details'}
                </span>
              )}
            </div>
            {/* Contract Details */}
            <div className="p-6">
              <h2 className="mb-6 text-xl font-bold text-gray-800">Contract Details</h2>

              <div className="divide-y">
                <div className="flex justify-between py-4">
                  <span className="text-gray-600">Status</span>
                  <StatusBadge status={status} />
                  {/* <Badge>{status === 'active' ? 'Accepted' : status}</Badge> */}
                  {/* <span className="font-medium text-emerald-500 capitalize"></span> */}
                </div>

                <div className="flex justify-between py-4">
                  <span className="text-gray-600">Total Amount</span>
                  <span className="font-medium">NPR {amount}</span>
                </div>

                {paymentType === 'projectBased' && deadline && (
                  <div className="flex justify-between py-4">
                    <span className="text-gray-600">Submission Date</span>
                    <span className="font-medium">{format(new Date(deadline.replace('Z', '')), 'MMM d, yyyy')}</span>
                  </div>
                )}

                <div className="mt-4">
                  <JobCategoryCard categoryInfo={categoryInfo} />
                </div>
                {/* <div className="flex justify-between py-4">
                  <span className="text-gray-600">Job Category</span>
                  <span className="font-medium">{category || 'no Category '}</span>
                </div> */}
              </div>
            </div>
            {/* <div className="border-b p-6 text-sm text-gray-600">
              <h2 className="text-xl font-bold text-gray-800">Payment Terms</h2>
              {paymentType === 'milestoneBased' ? (
                milestones?.map((milestone: any, index: number) => (
                  <div key={index} className="flex items-center justify-between border-b-[.5px] py-4">
                    <div className="flex flex-col items-start">
                      <span className="font-semibold text-gray-600">{milestone.title}</span>
                      <span className="text-gray-600">
                        {formatDate(typeof milestone?.date === 'string' ? milestone.date : milestone?.date?.toISOString() || '') || ''}
                      </span>
                    </div>
                    <span className="font-medium">NPR {milestone.amount}</span>
                  </div>
                ))
              ) : (
                <div className="flex items-center justify-between py-4">
                  <div className="flex flex-col items-start">
                    <span className="font-bold text-gray-600">
                      {paymentType == 'hourly' ? paymentType : paymentType === 'projectBased' ? 'Fixed' : ''}
                    </span>
                    <span className="text-gray-600">{formatDate(paymentDate || '')}</span>
                  </div>
                  <span className="font-medium">
                    NPR {amount} {priceTime(paymentType)}
                  </span>
                </div>
              )}
            </div> */}
            <div className="p-6">
              {paymentType === 'milestoneBased' ? (
                <div className="space-y-4">
                  {milestones?.map((milestone: Milestone, index: number) => (
                    <Card key={index} className="border border-gray-200 transition-colors hover:border-gray-300">
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-4">
                            <div className="shrink-0">
                              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100">
                                <span className="text-sm font-semibold text-blue-600">{index + 1}</span>
                              </div>
                            </div>
                            <div className="flex flex-col">
                              <h3 className="text-base font-semibold text-gray-900">{milestone.title}</h3>
                              <div className="mt-1 flex items-center gap-1">
                                <span className="text-sm text-gray-600">
                                  {typeof milestone.date === 'string'
                                    ? format(new Date(milestone.date.replace('Z', '')), 'dd MMM, yyyy')
                                    : ''}
                                </span>
                              </div>
                            </div>
                          </div>
                          <div className="w-37.5 text-right">
                            <div className="text-lg font-bold text-gray-900">NPR {milestone.amount.toLocaleString()}</div>
                            <div className="mt-1 text-xs text-gray-500">Milestone {index + 1}</div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <Card className="border border-gray-200">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="flex flex-col">
                          <h3 className="text-lg font-bold text-gray-900">{paymentType === 'hourly' ? 'Hourly Rate' : 'Fixed Price'}</h3>
                          {paymentDate && (
                            <div className="mt-1 flex items-center gap-1">
                              <span className="text-sm text-gray-600">
                                Due: {format(new Date(paymentDate.replace('Z', '')), 'dd MMM, yyyy')}
                              </span>
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="w-37.5 text-right">
                        <div className="text-2xl font-bold text-gray-900">
                          NPR {amount?.toLocaleString()}
                          {/* {priceTime(paymentType)} */}
                        </div>
                        <div className="mt-1 text-sm text-gray-500">{paymentType === 'hourly' ? 'Per hour' : 'Total amount'}</div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
            <div className="border-b p-6 text-gray-600">
              <h2 className="mb-2 text-xl font-bold text-gray-800">Cover Letter</h2>

              <p className="mb-4 whitespace-pre-line text-gray-600">
                {readMore || coverLetter.length <= MAX_PREVIEW_LENGTH ? coverLetter : `${coverLetter.slice(0, MAX_PREVIEW_LENGTH)}...`}
              </p>

              {coverLetter.length > MAX_PREVIEW_LENGTH && (
                <span
                  className="flex cursor-pointer items-center gap-1 text-sm font-medium text-blue-500 underline"
                  onClick={() => setReadMore(prev => !prev)}
                >
                  {readMore ? 'Read Less' : 'Read More'}
                </span>
              )}
            </div>
          </div>
        </div>
        <div>
          {/* proposal submit */}
          <div className="mb-5 space-y-4">
            <Button
              disabled={status !== 'pending'}
              onClick={() => setOpen(true)}
              className="text-primary border-primary hover:bg-primary w-full transform border bg-transparent shadow-none duration-200 hover:text-white"
            >
              Hire
            </Button>
            <Button
              disabled={shortlistData}
              onClick={() => shortlistFunction()}
              isLoading={isLoading}
              variant="outline"
              className="text-primary border-primary hover:bg-primary w-full transform border bg-transparent shadow-none duration-200 hover:text-white"
            >
              Shortlist
            </Button>
            <Button
              onClick={() => handleChat(connectionId)}
              variant="outline"
              className="text-primary border-primary hover:bg-primary w-full transform border bg-transparent shadow-none duration-200 hover:text-white"
            >
              Message Now
            </Button>
          </div>
          {/* Profile Card */}
          <div className="h-fit rounded-lg border p-4">
            <div className="flex items-center gap-3">
              <div className="relative mb-3 size-10 sm:size-12">
                <Avatar className="border-border size-10 border sm:size-12">
                  <AvatarImage
                    src={buildImagePath(userWithSellerInfo?.avatarUrl)}
                    alt={userWithSellerInfo?.name ? userWithSellerInfo.name : ''}
                  />
                  <AvatarFallback className="bg-primary/10 text-primary text-lg">
                    {userWithSellerInfo?.name ? userWithSellerInfo.name?.charAt?.(0).toUpperCase() : ''}
                  </AvatarFallback>
                </Avatar>
              </div>
              <div>
                <h3 className="font-medium">{userWithSellerInfo.name}</h3>
                <p className="mb-4 text-sm text-gray-600">{userWithSellerInfo.bio}</p>
              </div>
            </div>
            <div className="flex items-center justify-center">
              <Link
                href={buyerRoutes.profileView(userWithSellerInfo.id || '')}
                className="flex items-center justify-center text-sm font-medium text-blue-500 underline"
              >
                Go to profile <Link2 className="ml-1 h-4 w-4 rotate-180" />
              </Link>
            </div>
          </div>
        </div>
      </div>
      {/*  modal start */}
      <PaymentTermsForm
        sellerId={sellerId}
        projectId={projectId}
        projectPaymentType={paymentType}
        amount={paymentType === 'milestoneBased' ? milestones || [] : amount}
        open={open}
        setOpen={() => {
          setOpen(false)
        }}
        redirect={buyerRoutes.jobPostDetails(projectId, 'active=hire')}
        proposedDeadline={deadline}
      />
      {/*  modal end */}
    </div>
  )
}
