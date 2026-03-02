'use client'

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { cn, formatPrice } from '@/lib/utils'
import { buyerRoutes } from '@/routes/routes'
import { useAddChatMutation } from '@/store/features/chat/chatApi'
import { useUpdateProjectProposalMutation } from '@/store/features/proposal/projectProposalApi'
import { MessageCircleMore, Star, StarIcon } from 'lucide-react'
import Link from 'next/link'

import { Icons } from '@/components/custom/icons'
import LocationComponent from '@/components/shared/LocationComponent'
import { IChat } from '@/types'
import { buildImagePath } from '@/utils/buildImagePath'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import toast from 'react-hot-toast'
import PaymentTermsForm from '../../job-post-details/components/HireContact'

interface TalentCardProps {
  proposal: any
  maxSkillsToShow?: number
  isShortListed?: boolean
}

export function TalentCard({ proposal, maxSkillsToShow = 5, isShortListed = false }: TalentCardProps) {
  const [UpdateProjectProposal, { isLoading }] = useUpdateProjectProposalMutation()
  const [startChat] = useAddChatMutation()
  const [open, setOpen] = useState(false)
  const skills = proposal?.connection?.seller?.categories?.map((category: any) => category.name)
  const { push } = useRouter()
  const visibleSkills = skills?.slice(0, maxSkillsToShow)
  const remainingSkills = skills?.length - maxSkillsToShow

  const handleChat = async () => {
    await startChat(proposal?.connection?.id)
      .unwrap()
      .then((res: IChat) => {
        if (!res.lastMessage) {
          localStorage.setItem('tempChat', JSON.stringify(res))
          push(`/chat?id=${res.id}`)
        } else push(`/chat?id=${res.id}`)
      })
  }

  async function shortlist(data: any) {
    await UpdateProjectProposal({
      id: data?.id,
      data: {
        shortlist: !data?.shortlist
      }
    })
      .unwrap()
      .then((res: any) => {
        toast.success(`${!data?.shortlist ? 'Shortlisted add' : 'Shortlisted remove'}  successfully`)
      })
      .catch(error => {
        // router.push('/seller/find-work')
        toast.error(error?.data?.message || 'Something went wrong! Please try again later')
      })
  }

  return (
    <div className="border-t-2 border-gray-200 py-6">
      <div>
        <Link
          href={
            proposal.status === 'pending'
              ? buyerRoutes.proposalView(proposal.id)
              : `${buyerRoutes.contractDetails(proposal?.connection?.contract?.id, proposal.status)}`
          }
          className="grid grid-cols-1 gap-6 md:grid-cols-12"
        >
          {/* Left Column - Profile */}
          <div className="flex gap-4 md:col-span-3">
            <div className="relative size-10 shrink-0 overflow-hidden rounded-full sm:size-12">
              <Avatar className="border-border size-10 border sm:size-12">
                <AvatarImage
                  src={buildImagePath(proposal?.connection?.seller?.user?.avatar) || ''}
                  alt={proposal?.connection?.seller?.user?.name || ''}
                />
                <AvatarFallback className="bg-primary/10 text-primary text-lg">
                  {proposal?.connection?.seller?.user?.name ? proposal?.connection?.seller?.user?.name?.charAt?.(0).toUpperCase() : ''}
                </AvatarFallback>
              </Avatar>
            </div>
            <div>
              <Link href={buyerRoutes.profileView(proposal?.connection?.sellerId || '')} className="group">
                <h3 className="text-lg font-medium text-gray-900"> {proposal?.connection?.seller?.user?.name ?? ''}</h3>
              </Link>
              <LocationComponent
                city={proposal?.connection?.seller?.user?.address?.city}
                country={proposal?.connection?.seller?.user?.address?.country}
                type="talent"
              />
              {/* <p className="text-sm text-gray-500">{proposal?.connection?.seller?.user?.address?.city ?? ''}</p> */}
              <p className="mt-1 text-sm text-gray-700">{proposal?.connection?.seller?.title ?? ''}</p>
            </div>
          </div>
          {/* Middle Column - Stats */}
          <div className="space-y-3 md:col-span-3">
            {proposal?.connection?.seller?.isTopRated && (
              <div className="flex items-center gap-2">
                <div className="flex h-6 w-6 items-center justify-center rounded-full border border-blue-700 text-blue-700">
                  <Star className="h-3.5 w-3.5 fill-blue-700" />
                </div>
                <span className="text-sm font-medium">Top rated</span>
              </div>
            )}
            <div className="flex items-center gap-2">
              <div className="flex h-6 w-6 items-center justify-center rounded-full border border-gray-400 text-gray-500">
                <Icons.cash className="h-3.5 w-3.5" />
              </div>
              <span className="text-sm">
                <span className="font-medium">NPR {formatPrice(proposal?.connection?.seller?.totalEarned || 0)}</span> Total Earnings
              </span>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex h-6 w-6 items-center justify-center rounded-full border border-gray-400 text-gray-500">
                <StarIcon className={`h-3.5 w-3.5 fill-yellow-400 text-yellow-400`} />
              </div>
              <span className="text-sm">
                <span className="font-medium">{proposal?.connection?.seller?.user?.rating_seller || 0}</span>
              </span>
            </div>
          </div>
          {/* Middle Column - Qualifications */}

          <div
            className={cn('flex flex-wrap content-start gap-2 md:col-span-3', {
              'hidden md:flex': !skills?.length
            })}
          >
            {visibleSkills?.map((skill: any, index: number) => (
              <Badge key={index} variant="secondary" className="border-0 bg-teal-50 text-teal-600 hover:bg-teal-100">
                {skill}
              </Badge>
            ))}

            {remainingSkills > 0 && (
              <Badge variant="secondary" className="border-0 bg-teal-50 text-teal-600 hover:bg-teal-100">
                {remainingSkills}+
              </Badge>
            )}
          </div>
          {/* Right Column - Details */}
          <div className="md:col-span-3">
            <p className="text-lg font-semibold">
              NPR {proposal?.connection?.contract?.amount ? proposal?.connection?.contract?.amount : proposal?.amount || 0}
            </p>
            <p className="mt-2 line-clamp-4 text-sm whitespace-pre-line text-gray-700"> {proposal?.message ?? ''}</p>
          </div>
        </Link>

        <div className="flex flex-col-reverse justify-between gap-1.5 sm:flex-row sm:items-center sm:gap-0">
          <div className="flex justify-start gap-2 md:col-span-12 md:mt-4">
            {isShortListed ? (
              <Button
                size="sm"
                disabled={isLoading}
                isLoading={isLoading}
                onClick={() => shortlist?.(proposal)}
                className="h-9 bg-teal-600 hover:bg-teal-700"
              >
                Cancel
              </Button>
            ) : (
              <Button
                disabled={proposal?.shortlist}
                isLoading={isLoading}
                variant="outline"
                size="sm"
                onClick={() => shortlist?.(proposal)}
                className="border-primary h-9 border text-teal-600 hover:bg-teal-50 hover:text-white"
              >
                Shortlist
              </Button>
            )}

            <Button
              size="sm"
              onClick={() => setOpen(true)}
              disabled={proposal?.status !== 'pending'}
              className="h-9 bg-teal-600 hover:bg-teal-700"
            >
              Hire
            </Button>
            <Button
              onClick={() => handleChat()}
              className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#023D54] hover:bg-[#023D54]/80"
            >
              <MessageCircleMore className="text-white" />
            </Button>
          </div>
        </div>
      </div>
      <PaymentTermsForm
        sellerId={proposal?.connection?.sellerId}
        projectId={proposal?.connection?.projectId}
        projectPaymentType={proposal?.paymentType}
        amount={proposal?.paymentType === 'milestoneBased' ? proposal?.milestones || [] : proposal?.amount || 0}
        open={open}
        setOpen={() => {
          setOpen(false)
        }}
        proposedDeadline={proposal?.deadline}
      />
    </div>
  )
}
