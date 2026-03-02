'use client'

import { Button } from '@/components/ui/button'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import { buyerAndSellerRoutes } from '@/routes/routes'
import { ShieldAlert } from 'lucide-react'
import Link from 'next/link'

interface VerificationModalProps {
  open: boolean
  onClose: () => void
  userType: 'seller' | 'buyer'
}

export default function VerificationMessage({ open, onClose, userType }: VerificationModalProps) {
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <div className="flex flex-col items-center justify-center gap-4 py-6 text-center">
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-amber-100">
            <ShieldAlert className="h-10 w-10 text-amber-600" />
          </div>

          <h2 className="text-xl font-bold">Verification Required</h2>

          <p className="text-gray-600">
            Your account needs to be verified before you can apply for jobs. Please complete the verification process in your account
            settings.
          </p>

          <Link
            href={buyerAndSellerRoutes.setting(userType, `active=${userType == 'buyer' ? 'profile-verification' : 'kyc-verification'}`)}
          >
            <Button className="mt-2 w-full" onClick={onClose}>
              Verify
            </Button>
          </Link>
        </div>
      </DialogContent>
    </Dialog>
  )
}
