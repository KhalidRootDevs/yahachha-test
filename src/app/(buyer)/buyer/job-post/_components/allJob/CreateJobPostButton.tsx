import VerificationMessage from '@/app/(auth)/verification/VerificationMessage'
import { Button } from '@/components/ui/button'
import { buyerRoutes } from '@/routes/routes'
import { RootState } from '@/store'
import { IUser } from '@/types'
import Link from 'next/link'
import { useState } from 'react'
import { useSelector } from 'react-redux'

export default function CreateJobPostButton() {
  const [verificationModal, setVerificationModal] = useState(false)
  const { user }: any = useSelector((state: RootState) => state?.auth)

  const handelVerificationModal = (user: IUser) => {
    if (!user?.verified || !user?.user?.phoneVerified) {
      setVerificationModal(true)
    }
  }

  return (
    <>
      {user?.verified && user?.user?.phoneVerified ? (
        <Link href={buyerRoutes.jobPostCreate}>
          <Button className="bg-primary rounded-md px-4 py-2 text-white hover:bg-teal-600">Create a Job Post</Button>
        </Link>
      ) : (
        <Button onClick={() => handelVerificationModal(user as IUser)} className="text-white">
          Create a Job Post
        </Button>
      )}
      <VerificationMessage open={verificationModal} onClose={() => setVerificationModal(false)} userType={user?.user?.role?.name} />
    </>
  )
}
