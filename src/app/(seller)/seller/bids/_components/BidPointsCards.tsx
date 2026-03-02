'use client'

import { CreditCard, Info, Minus, Plus } from 'lucide-react'
import { useEffect, useState } from 'react'

import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useAuth } from '@/hooks/use-auth'
import { useGetSettingsPublicQuery } from '@/store/features/settings/settingsApi'
import { useRouter } from 'next/navigation'

export default function BidPointsCards() {
  const { data: settingsData, isLoading } = useGetSettingsPublicQuery({})
  const { user } = useAuth()
  const { push } = useRouter()
  const [amountToPay, setAmountToPay] = useState(100)
  useEffect(() => {
    if (settingsData?.minBidAmount) {
      setAmountToPay(Number(settingsData?.minBidAmount))
    }
  }, [settingsData?.minBidAmount])
  const totalCurrentConnect = user?.connects
  const currentBids = totalCurrentConnect
  const bidRate = (Number(settingsData?.minBidAmount) / Number(settingsData?.bidUnit)).toFixed(2) || 10
  const minAmount = Number(settingsData?.minBidAmount) || 100
  const maxAmount = Number(settingsData?.maxBidAmount) || 1000
  const amountIncrement = Number(minAmount)

  const bidsToReceive = Math.floor(amountToPay / Number(bidRate))
  const newBalance = currentBids + bidsToReceive

  const handleAmountChange = (value: string) => {
    const numValue = Number.parseInt(value) || 0
    if (numValue >= 0 && numValue <= maxAmount) {
      setAmountToPay(numValue)
    }
  }

  const adjustAmount = (adjustment: number) => {
    const newValue = amountToPay + adjustment
    if (newValue >= minAmount && newValue <= maxAmount) {
      setAmountToPay(newValue)
    }
  }

  const isValidAmount = amountToPay >= minAmount && amountToPay <= maxAmount && amountToPay % amountIncrement === 0

  return (
    <div className="space-y-6 px-4 lg:px-0">
      <div className="space-y-2 text-center">
        <h1 className="text-3xl font-bold text-gray-900">Buy Bids</h1>
        <p className="text-gray-600">Enter amount to purchase bidding credits</p>
      </div>

      <div className="grid grid-cols-3 gap-2">
        <div className="grid-cols col-span-3 grid items-center gap-2 lg:col-span-1">
          <Card>
            <Card className="mx-6 h-full">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CreditCard className="h-5 w-5" />
                  Current Balance
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-primary text-3xl font-bold">{currentBids} Bids</div>
                <p className="mt-1 text-sm text-gray-500">Available for bidding</p>
              </CardContent>
            </Card>
            <CardHeader>
              <CardTitle>Purchase Amount</CardTitle>
              <CardDescription>
                Rate: <span className="font-semibold text-gray-900">NPR {bidRate} per bid</span>
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="rounded-lg bg-blue-50 p-4">
                <div className="text-center">
                  <div className="text-sm text-gray-600">You will receive</div>
                  <div className="text-3xl font-bold text-blue-600">{bidsToReceive} Bids</div>
                  <div className="text-sm text-gray-500">
                    NPR {amountToPay} ÷ NPR {bidRate} per bid
                  </div>
                </div>
              </div>

              {/* Quick Purchase Options */}
              <div className="space-y-2">
                <Label>Quick Purchase Options</Label>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  {Array.from({ length: Math.min(4, Math.floor((maxAmount - minAmount) / amountIncrement) + 1) }, (_, idx) => {
                    const amount = minAmount + idx * amountIncrement
                    if (amount > maxAmount) return null
                    return (
                      <Button
                        key={amount}
                        variant="outline"
                        size="sm"
                        onClick={() => setAmountToPay(amount)}
                        className={amountToPay === amount ? 'ring-2 ring-blue-500' : ''}
                      >
                        NPR {amount.toLocaleString()}
                        <span className="block text-xs">{Math.floor(amount / Number(bidRate))} Bids</span>
                      </Button>
                    )
                  })}
                </div>
              </div>

              <div className="w-full space-y-2">
                <Label htmlFor="amount-input">Amount (NPR)</Label>
                <div className="flex w-full items-center gap-2">
                  <Button variant="outline" size="icon" onClick={() => adjustAmount(-amountIncrement)} disabled={amountToPay <= minAmount}>
                    <Minus className="h-4 w-4" />
                  </Button>
                  <div className="relative w-full lg:w-[280px]">
                    <span className="absolute top-1/2 left-3 -translate-y-1/2 text-lg font-semibold text-gray-500">NPR</span>
                    <Input
                      id="amount-input"
                      type="number"
                      value={amountToPay}
                      onChange={e => handleAmountChange(e.target.value)}
                      className="w-full pl-14 text-center text-lg font-semibold"
                      min={minAmount}
                      max={maxAmount}
                      step={amountIncrement}
                    />
                  </div>
                  <Button variant="outline" size="icon" onClick={() => adjustAmount(amountIncrement)} disabled={amountToPay >= maxAmount}>
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
                {!isValidAmount && (
                  <div className="mt-1 text-sm text-red-600">
                    Please enter an amount between NPR {minAmount} and NPR {maxAmount.toLocaleString()} in multiples of NPR{' '}
                    {amountIncrement}.
                  </div>
                )}
                <p className="text-sm text-gray-500">
                  Minimum: NPR {minAmount} • Maximum: NPR {maxAmount.toLocaleString()}
                </p>
                <p className="text-sm text-gray-500">Amount must be in multiples of NPR {amountIncrement}</p>
              </div>
            </CardContent>
          </Card>
        </div>
        <Card className="col-span-3 flex w-full flex-col justify-between py-4 lg:col-span-2">
          <CardHeader>
            <CardTitle>Order Summary</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <div className="flex justify-between">
                <span>Amount to Pay</span>
                <span>NPR {amountToPay.toFixed(2)}</span>
              </div>
              {Number(settingsData?.govtVat) > 0 && (
                <div className="flex justify-between">
                  <span>Govt Vat ({settingsData?.govtVat}%)</span>
                  <span>NPR {(amountToPay * (settingsData?.govtVat / 100)).toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Bids to Receive</span>
                <span className="font-semibold text-blue-600">{bidsToReceive} Bids</span>
              </div>
              <hr />
              <div className="flex justify-between text-lg font-semibold">
                <span>Total</span>
                <span>NPR {(amountToPay + amountToPay * (settingsData?.govtVat / 100)).toFixed(2)}</span>
              </div>
            </div>

            <div className="space-y-2 rounded-lg bg-gray-50 p-4">
              <div className="flex justify-between">
                <span className="text-gray-600">Current Balance:</span>
                <span className="font-medium">{currentBids} Bids</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">After Purchase:</span>
                <span className="text-primary font-bold">{newBalance} Bids</span>
              </div>
            </div>

            <Alert>
              <Info className="h-4 w-4" />
              <AlertDescription>Bids expire 1 month from purchase date. Each bid allows you to submit one proposal.</AlertDescription>
            </Alert>

            {/* {amountToPay % amountIncrement !== 0 && amountToPay >= minAmount && (
              <div className="rounded-lg bg-yellow-50 p-4">
                <h4 className="mb-2 font-semibold text-yellow-800">Amount Adjustment</h4>
                <div className="text-sm text-yellow-700">
                  <p>Your amount will be rounded down to the nearest NPR 100.</p>
                  <p>
                    Effective amount:{' '}
                    <span className="font-semibold">NPR {Math.floor(amountToPay / amountIncrement) * amountIncrement}</span>
                  </p>
                  <p>
                    Bids you'll receive: <span className="font-semibold">{Math.floor(amountToPay / bidRate)} bids</span>
                  </p>
                </div>
              </div>
            )} */}
          </CardContent>
          <Card className="mx-3 my-3 border-0 shadow-none lg:my-0">
            <CardContent className="pt-6">
              <div className="mb-4 text-sm text-gray-600">
                You're authorizing the platform to charge NPR {amountToPay} from your account. If you have sufficient funds, we will
                withdraw from your account balance. Otherwise, the full amount will be charged to your primary billing method.
              </div>

              <div className="flex flex-col-reverse gap-3 lg:flex-row">
                <Button variant="outline" onClick={() => push('/')} className="w-full flex-1" type="button">
                  Cancel
                </Button>

                <Button
                  onClick={() => push(`/pay-now/connects/${bidsToReceive}?amount=${amountToPay}&cp=${bidRate}`)}
                  type="submit"
                  disabled={!isValidAmount || bidsToReceive === 0 || isLoading}
                  className="w-full flex-1"
                >
                  Pay NPR {(amountToPay + amountToPay * (settingsData?.govtVat / 100)).toFixed(2)} for {bidsToReceive} Bid
                  {bidsToReceive !== 1 ? 's' : ''}
                </Button>
              </div>
            </CardContent>
          </Card>
        </Card>
      </div>
    </div>
  )
}
