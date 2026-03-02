'use client'

import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { RootState } from '@/store'
import { Crown } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { type FC } from 'react'
import toast from 'react-hot-toast'
import { useSelector } from 'react-redux'

interface BidsCardProps {
  className?: string
  totalBids: number
  subscriptionType: string
  daysRemaining: number
  subPackageLength: number
  isFree: boolean
}

const BidsCard: FC<BidsCardProps> = ({
  className,
  totalBids = 5,
  subscriptionType = 'Silver Monthly Subscriber',
  daysRemaining = 15,
  subPackageLength,
  isFree
}) => {
  const { user }: any = useSelector((state: RootState) => state?.auth)

  const router = useRouter()
  return (
    <div className={cn('bg-background-primary overflow-hidden rounded-lg', className)}>
      <div className="flex flex-col gap-6 pt-0">
        <div className="mt-4 rounded-lg bg-white p-6">
          <div className="my-3 flex items-center justify-between">
            <h3 className="text-lg font-bold">Total Bids: {totalBids}</h3>
          </div>
          <hr />
          <p className="my-3 text-gray-600">Use these bids on a job post to increase your chances of getting hired.</p>
          {user?.verified ? (
            // ✅ Verified → can buy bids
            <Link href="/seller/bids">
              <Button className="text-md w-fit px-8 py-4 font-medium">Buy Bids</Button>
            </Link>
          ) : (
            <Button
              onClick={() => {
                toast.error('You need to verify your account first')
                router.push('/seller/settings?active=kyc-verification')
              }}
              className="text-md w-fit px-8 py-4 font-medium"
            >
              Buy Bids
            </Button>
          )}
        </div>

        {subPackageLength > 0 ? (
          <div className="relative rounded-lg bg-white p-6 shadow-md">
            {!isFree && <Crown className="absolute top-1 right-2 h-5 w-5 fill-purple-600 text-purple-600" />}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="text-sm font-medium text-gray-600">Current Plan</span>
                <div className="flex items-center gap-2">
                  <span
                    className={cn(
                      'rounded-full px-3 py-1 text-sm font-semibold',
                      isFree ? 'border border-gray-200 bg-gray-100 text-gray-700' : 'border border-purple-200 bg-purple-100 text-purple-700'
                    )}
                  >
                    {isFree ? 'Free' : subscriptionType}
                  </span>
                </div>
              </div>
            </div>
            {isFree ? (
              <>
                <p className="my-3 text-gray-600"> Enjoy basic features at no cost.</p>
                <p className="my-3 text-gray-600">🔓 Upgrade your plan to unlock premium features and increase your earning potential.</p>
              </>
            ) : (
              <p className="my-3 text-gray-600">{daysRemaining} days remaining in your current billing cycle.</p>
            )}

            <div className="flex items-center gap-2">
              <Link href={'/subscription'}>
                <Button className="text-md w-fit px-8 py-4 font-medium">Upgrade</Button>
              </Link>
              {subPackageLength > 0 && (
                <Link href={'/seller/settings?active=subscriptions-plan'}>
                  <Button variant="outline" className="text-md w-fit px-8 py-4 font-medium">
                    View More
                  </Button>
                </Link>
              )}
            </div>
          </div>
        ) : (
          <></>
        )}
      </div>
    </div>
  )
}

export default BidsCard
