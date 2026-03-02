'use client'

import { useState } from 'react'

import { Button } from '@/components/ui/button'

import VerificationModal from '@/app/(auth)/verification/Verification'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { RootState } from '@/store'
import { CheckCircle, Smartphone } from 'lucide-react'
import { useSelector } from 'react-redux'

export function PhoneVerificationSection() {
  const { user }: any = useSelector((state: RootState) => state?.auth)
  const [isModalOpen, setIsModalOpen] = useState(false)

  return (
    <div className="space-y-6">
      <Card id="#phone">
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-100">
              <Smartphone className="text-primary h-5 w-5" />
            </div>
            <div>
              <CardTitle className="text-lg">Mobile Number Verification</CardTitle>
              <CardDescription>Verify your mobile number to secure your account</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border p-4">
            <div className="flex items-center gap-3">
              <div className="text-sm">
                <p className="font-medium text-gray-900">{!user?.user?.phoneVerified && 'No mobile number set'}</p>
                {user?.user?.phoneVerified && (
                  <div>
                    <p className="text-gray-500">Phone number</p>
                    <div className="text-primary flex flex-col gap-2 min-[400px]:flex-row">
                      <p>{user?.user?.phone}</p>
                      <div className="flex items-center gap-2">
                        <CheckCircle className="h-4 w-4" />
                        <span className="text-sm font-medium">Verified</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setIsModalOpen(true)}
                className="hover:bg-primary border-blue-200"
              >
                {user?.user?.phoneVerified ? 'Change Number' : 'Add Number'}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
      <VerificationModal open={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </div>
  )
}
