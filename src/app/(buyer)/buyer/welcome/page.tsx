'use client'

import VerificationMessage from '@/app/(auth)/verification/VerificationMessage'
import { RootState } from '@/store'
import Image from 'next/image'
import { useState } from 'react'
import { useSelector } from 'react-redux'
import CreateJobPostButton from '../job-post/_components/allJob/CreateJobPostButton'

export default function Page() {
  const [verificationModal, setVerificationModal] = useState(false)
  const user = useSelector((state: RootState) => state.auth.user)
  return (
    <section className="w-full overflow-hidden">
      <div className="min-h-[500px] md:min-h-[600px]">
        <div className="container mx-auto px-4 py-12 md:py-16 lg:py-20">
          <div className="flex flex-col items-center justify-between gap-8 lg:flex-row lg:gap-12">
            {/* Left side - Text content */}
            <div className="z-10 w-full">
              <h1 className="text-4xl leading-tight font-bold text-gray-900 md:text-5xl lg:text-6xl">
                Welcome, {user?.user?.name || 'Unknown explorer'}!
                <br />
                Ready to Post Your
                <br />
                First Job?
              </h1>
              <p className="mt-4 max-w-md text-lg text-gray-700 md:mt-6">
                Connect with top talent effortlessly—post your first job and find the perfect match in no time!
              </p>
              {/* {true ? <Button onClick={() => setVerificationModal(true)} >
                Create New Job
              </Button> :
                <Link href={'/buyer/job-post-create'}>
                  <Button className="bg-primary mt-6 h-auto rounded-md px-6 py-2 text-lg text-white md:mt-8">Create New Job</Button>
                </Link>} */}
              <CreateJobPostButton />
            </div>

            {/* Right side - Image */}
            <div className="z-10 mt-8 hidden w-full lg:mt-0 lg:block">
              <Image
                src="/images/buyer-jobpost-homepage-heroImage.webp"
                alt="Find the best talent"
                width={500}
                height={500}
                className="h-[500px] w-[650px]"
              />
            </div>
          </div>
        </div>
      </div>
      <VerificationMessage open={verificationModal} onClose={() => setVerificationModal(false)} userType={user.user.role.name} />
    </section>
  )
}
