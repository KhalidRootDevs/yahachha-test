'use client'

import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { useAuth } from '@/hooks/use-auth'
import type { IDispute } from '@/types'
import { AlertTriangle, CheckCircle, Clock, FileText, MessageSquare, Shield, User } from 'lucide-react'
import type React from 'react'

interface DisputeSectionProps {
  status: 'active' | 'inactive' | string
  checkDispute?: boolean
  paymentType: 'milestoneBased' | 'fixedPrice' | string
  paymentReleaseCheck: boolean
  dispute: IDispute[]
  setDisputeModal: (isOpen: boolean) => void
}

const DisputeSection: React.FC<DisputeSectionProps> = ({
  status,
  checkDispute = false,
  paymentType,
  paymentReleaseCheck,
  dispute,
  setDisputeModal
}) => {
  const isMilestoneReleased = paymentType === 'milestoneBased' ? paymentReleaseCheck : true
  const shouldShowSection = status === 'active' && checkDispute && isMilestoneReleased
  const currentDispute = dispute?.[0] || null
  const { user } = useAuth()

  if (!shouldShowSection) return null

  return (
    <div className={`${user?.user.role?.name === 'buyer' && 'p-4 sm:p-6'}`}>
      {currentDispute ? (
        <Card className="border-l-4 border-l-orange-400 shadow-sm">
          <CardContent className="p-6">
            <div className="mb-4 flex items-start justify-between">
              <div className="flex items-center gap-2">
                <Shield className="h-5 w-5 text-orange-500" />
                <h3 className="text-lg font-semibold text-gray-900">Active Dispute</h3>
              </div>
              <Badge variant="outline" className={`flex items-center gap-1 ${getStatusColor(currentDispute.status)}`}>
                {getStatusIcon(currentDispute.status)}
                <span className="capitalize">{currentDispute.status}</span>
              </Badge>
            </div>

            <div className="space-y-4">
              {/* Raised By Section */}
              {((user?.user.role?.name === 'seller' && currentDispute?.raisedBy === 'buyer') ||
                (user?.user.role?.name === 'buyer' && currentDispute?.raisedBy === 'seller')) && (
                <div className="flex items-center gap-3 rounded-lg border border-blue-100 bg-blue-50 p-3">
                  <User className="h-4 w-4 shrink-0 text-blue-600" />
                  <div>
                    <p className="text-sm font-medium text-blue-900">Raised by</p>
                    <p className="text-sm text-blue-700 capitalize">{currentDispute?.raisedBy || 'N/A'}</p>
                  </div>
                </div>
              )}

              {/* Reason Section */}
              <div className="flex items-start gap-3 rounded-lg border border-gray-200 bg-gray-50 p-3">
                <MessageSquare className="mt-0.5 h-4 w-4 shrink-0 text-gray-600" />
                <div className="flex-1">
                  <p className="mb-1 text-sm font-medium text-gray-900">Dispute Reason</p>
                  <p className="text-sm leading-relaxed text-gray-700">{currentDispute.reason || 'No reason provided'}</p>
                </div>
              </div>

              {/* Payment Resolution */}
              {currentDispute.status === 'resolved' && currentDispute.paymentResolvedTo && (
                <>
                  <Separator />
                  <div className="flex items-center gap-3 rounded-lg border border-green-100 bg-green-50 p-3">
                    <CheckCircle className="h-4 w-4 shrink-0 text-green-600" />
                    <div>
                      <p className="text-sm font-medium text-green-900">Payment Resolved</p>
                      <p className="text-sm text-green-700 capitalize">
                        Payment awarded to: <span className="font-medium">{currentDispute.paymentResolvedTo}</span>
                      </p>
                    </div>
                  </div>
                </>
              )}

              {/* Admin Note */}
              {currentDispute.note && (
                <div className="flex items-start gap-3 rounded-lg border border-amber-100 bg-amber-50 p-3">
                  <FileText className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                  <div className="flex-1">
                    <p className="mb-1 text-sm font-medium text-amber-900">Admin Note</p>
                    <p className="text-sm leading-relaxed text-amber-800">{currentDispute.note}</p>
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="flex gap-1 text-gray-600">
          <p>If you're experiencing issues with this project, you can</p>
          <span onClick={() => setDisputeModal(true)} className="cursor-pointer font-medium text-emerald-500">
            {' '}
            Open a Dispute
          </span>
        </div>
      )}
    </div>
  )
}

export default DisputeSection

const getStatusIcon = (status: string) => {
  switch (status?.toLowerCase()) {
    case 'resolved':
      return <CheckCircle className="h-4 w-4 text-green-500" />
    case 'pending':
      return <Clock className="h-4 w-4 text-yellow-500" />
    case 'open':
      return <AlertTriangle className="h-4 w-4 text-red-500" />
    default:
      return <MessageSquare className="h-4 w-4 text-blue-500" />
  }
}

const getStatusColor = (status: string) => {
  switch (status?.toLowerCase()) {
    case 'resolved':
      return 'bg-green-100 text-green-800 border-green-200'
    case 'pending':
      return 'bg-yellow-100 text-yellow-800 border-yellow-200'
    case 'open':
      return 'bg-red-100 text-red-800 border-red-200'
    default:
      return 'bg-blue-100 text-blue-800 border-blue-200'
  }
}
