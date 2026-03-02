'use client'

import { getSubscriptionAccess } from '@/app/subscriptionAccess'
import Modal from '@/components/custom/modal'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useAuth } from '@/hooks/use-auth'
import { useUpdateSellerMutation } from '@/store/features/seller/sellerApi'
import { useGetSettingsPublicQuery } from '@/store/features/settings/settingsApi'
import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'

interface EditHourlyRateModalProps {
  isOpen: boolean
  onClose: () => void
  currentRate: number
  onSave: (rate: number) => void
}

export default function EditHourlyRateModal({ isOpen, onClose, currentRate = 15.0, onSave }: EditHourlyRateModalProps) {
  const [hourlyRate, setHourlyRate] = useState(currentRate || 0)
  const [serviceFee, setServiceFee] = useState(0)
  const [platformFee, setPlatformFee] = useState(0)
  const [finalRate, setFinalRate] = useState(0)
  const [updateSeller] = useUpdateSellerMutation()
  const [error, setError] = useState('')
  const userSubscription = getSubscriptionAccess()
  const { data: settingsData, isLoading } = useGetSettingsPublicQuery({})
  const { user } = useAuth()
  const isTopRated = user?.isTopRated || false
  useEffect(() => {
    if (userSubscription) {
      const fee = isTopRated ? settingsData?.platformFeeForTopSeller || 0 : userSubscription?.usageLimits?.platformFee || 0
      setPlatformFee(fee)
      // Calculate initial service fee based on currentRate
      const initialServiceFee = Number.parseFloat((currentRate * (Number(fee) / 100)).toFixed(2))
      setServiceFee(initialServiceFee)
      setFinalRate(Number.parseFloat((currentRate - initialServiceFee).toFixed(2)))
    }
  }, [currentRate])

  useEffect(() => {
    if (platformFee >= 0) {
      const fee = Number.parseFloat((hourlyRate * (Number(platformFee) / 100)).toFixed(2))
      setServiceFee(fee)
      setFinalRate(Number.parseFloat((hourlyRate - fee).toFixed(2)))
    }
  }, [hourlyRate, platformFee])

  const handleSave = async () => {
    try {
      const res = await updateSeller({ rate: hourlyRate }).unwrap()
      if (res) {
        onSave(hourlyRate)
        toast.success('Hourly rate updated successfully')
      } else {
        toast.success('Hourly rate updated')
      }
      onClose()
    } catch (error) {
      toast.error('Failed to update hourly rate')
    }
  }

  return (
    <Modal contentClass="min-w-full lg:min-w-[725px]" isOpen={isOpen} onClose={onClose} header="Change Range Rate">
      <div className="space-y-4 p-4">
        <p className="text-sm text-gray-600">Please Note that new Range Rate will only apply to new contracts.</p>

        <div className="py-2">
          <p className="text-gray-700">
            Your Profile rate: <span className="font-medium">npr {Number(currentRate)?.toFixed(2)}</span>
          </p>
        </div>

        <div className="flex flex-col space-y-1">
          <div className="flex justify-between">
            <div>
              <Label htmlFor="hourly-rate" className="font-medium">
                Range Rate
              </Label>
              <p className="text-sm text-gray-600">Total Amount the client will see</p>
            </div>
            <div className="flex items-center gap-2">
              <span>NPR</span>
              <div className="w-24">
                <Input
                  id="hourly-rate"
                  type="number"
                  defaultValue={currentRate}
                  placeholder="Enter Rate"
                  onChange={e => {
                    const value = e.target.value
                    if (Number(value) < 10 || Number(value) > 5000) {
                      setError('Hourly rate must be between 10 and 5000.')
                    } else if (/^\d+(\.\d{0,2})?$/.test(value) && Number(value) > 0) {
                      setHourlyRate(Number(value))
                      setError('')
                    } else {
                      setError('Invalid hourly rate.')
                    }
                  }}
                  className="text-right"
                />
              </div>
            </div>
          </div>
          {error && <p className="text-sm text-red-500">{error}</p>}
        </div>

        <div className="flex justify-between space-y-1">
          <Label htmlFor="service-fee" className="font-medium">
            {platformFee}% Service Fee
          </Label>
          <div className="flex items-center gap-2">
            <span>NPR</span>
            <Input id="service-fee" value={`-${serviceFee.toFixed(2)}`} disabled readOnly className="w-full px-2 text-right" />
          </div>
        </div>

        <div className="flex justify-between space-y-1">
          <div>
            <Label htmlFor="final-rate" className="font-medium">
              Range Rate
            </Label>
            <p className="text-sm text-gray-600">Total Amount the client will see</p>
          </div>
          <div className="flex items-center gap-2">
            <span>NPR</span>
            <Input id="final-rate" value={finalRate.toFixed(2)} readOnly className="w-full px-2 text-right" />
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-4">
          <Button variant="outline" onClick={onClose} className="text-gray-500">
            Cancel
          </Button>
          <Button disabled={!!error} onClick={handleSave} className="bg-teal-600 hover:bg-teal-700">
            Save
          </Button>
        </div>
      </div>
    </Modal>
  )
}
