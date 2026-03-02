'use client'
import LogoLoader from '@/components/custom/loader'
import { cn } from '@/lib/utils'
import { useGetSingleProjectQuery } from '@/store/features/project/projectApi'
import { ArrowLeft } from 'lucide-react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { useState } from 'react'
import Hire from './Hire'
import InviteTalents from './invite-talents/InviteTalents'
import ReviewProposals from './ReviewProposals'
import ViewPost from './ViewPost'
import { useSocketNotificationAndSound } from '@/utils/socket-info/socket-notification-and-sound'
type JobPostDetailsHomeProps = {
  id: string
}
interface StepOption {
  value: string
  label: string
}
export default function JobPostDetailsHome({ id }: JobPostDetailsHomeProps) {
  const searchParams = useSearchParams()
  const router = useRouter()

  const { data: proposalData, isLoading: projectDataLoading, refetch } = useGetSingleProjectQuery(id, { skip: !id })
  // ==========notifimation get then refetch data=======
  useSocketNotificationAndSound(refetch)
  // ==========notifimation get then refetch data=======
  const inviteTalentPrice =
    (proposalData?.paymentType === 'fixed' && proposalData?.fixedAmount) ||
    (proposalData?.paymentType === 'hourly' && proposalData?.minAmount) ||
    0

  const inviteTalentProjectType = proposalData?.paymentType === 'fixed' ? 'projectBased' : 'hourly'
  // const steps = ['View Post', 'Invite Talents', 'Hire', 'Review Proposals']
  const steps: StepOption[] =
    proposalData?.status === 'draft' || proposalData?.status === 'pending_verification' || proposalData?.status === 'denied'
      ? [{ value: 'post', label: 'View Post' }]
      : proposalData?.status === 'deleted'
        ? [
            { value: 'post', label: 'View Post' },
            { value: 'hire', label: 'Hire' },
            { value: 'proposals', label: 'Review Proposals' }
          ]
        : [
            { value: 'post', label: 'View Post' },
            { value: 'invite', label: 'Invite Talents' },
            { value: 'hire', label: 'Hire' },
            { value: 'proposals', label: 'Review Proposals' }
          ]

  const active = searchParams.get('active') || ''
  const [activeStep, setActiveStep] = useState(active || 'post')

  return projectDataLoading ? (
    <div className="my-2 rounded-md border py-10 shadow">
      <LogoLoader />
    </div>
  ) : proposalData?.id ? (
    <div className="mx-auto max-w-7xl px-4 py-6">
      {/* Back button and title */}
      <div className="mb-6 flex items-center">
        <Link href="/buyer/job-post" className="flex items-center text-gray-600 hover:text-gray-900">
          <ArrowLeft className="mr-2 h-5 w-5" />
          <span className="text-xl font-medium">{proposalData?.title || ''}</span>
        </Link>
      </div>

      {/* Progress Steps */}
      <div className="flex w-full flex-col gap-3 sm:flex-row">
        {steps.map((step: StepOption, index) => (
          <div key={step.value} className="flex w-full cursor-pointer items-center justify-center lg:w-1/4">
            <div
              onClick={() => {
                setActiveStep(step.value)
                router.push(`?active=${step.value}`)
              }}
              className={cn('flex w-full items-center justify-center bg-white py-3 text-[#71717A]', {
                'bg-primary text-white': activeStep === step.value
              })}
              style={{
                clipPath:
                  index === 0
                    ? 'polygon(95% 0, 100% 50%, 95% 100%, 0% 100%, 0 51%, 0% 0%)'
                    : index === steps.length - 1
                      ? 'polygon(100% 0%, 100% 54%, 100% 100%, 5% 100%, 0% 50%, 5% 0)'
                      : 'polygon(95% 0, 100% 50%, 95% 100%, 0% 100%, 5% 50%, 0% 0%)'
              }}
            >
              {step.label}
            </div>
          </div>
        ))}
      </div>

      <>
        {activeStep === 'post' && <ViewPost data={proposalData} />}
        {proposalData?.status !== 'draft' && activeStep === 'invite' && (
          <InviteTalents
            projectStatus={proposalData?.status}
            connections={proposalData?.connections || []}
            projectId={proposalData?.id}
            projectPrice={inviteTalentPrice}
            projectType={inviteTalentProjectType}
          />
        )}
        {proposalData?.status !== 'draft' && activeStep === 'hire' && <Hire id={id} />}
        {proposalData?.status !== 'draft' && activeStep === 'proposals' && <ReviewProposals ProjectId={id} />}
      </>
    </div>
  ) : (
    <div className="mx-auto mt-3 max-w-7xl rounded-xl border bg-gray-100">
      <div className="m-2 flex flex-col items-center justify-center py-16">
        <img src="/images/no-job-post.png" alt="No Data Found" className="mb-6 h-32 w-32" />
        <h2 className="mb-2 text-xl font-semibold text-gray-700">No Job Post Found</h2>
        <p className="text-center text-gray-500">The job post you are looking for does not exist or could not be found.</p>
      </div>
    </div>
  )
}
