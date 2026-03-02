'use client'

import Modal from '@/components/custom/modal'
import { JOB } from '@/components/forms/constants'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { GetSettings } from '@/lib/getSettingsData'
import { cn, formatPriceWithUs } from '@/lib/utils'
import { useEffect, useState } from 'react'

interface EditBudgetModalProps {
  isOpen: boolean
  onClose: () => void
  currentBudget: any
  onSave: (budget: string) => void
}

export default function EditBudgetModal({ isOpen, onClose, currentBudget, onSave }: EditBudgetModalProps) {
  const minJobPrice = Number(GetSettings('amountMin') || JOB.PRICE.MIN)
  const maxJobPrice = Number(GetSettings('amountMax') || JOB.PRICE.MAX)

  const [error, setError] = useState<string>('')
  const [paymentType, setPaymentType] = useState<'hourly' | 'fixed'>(currentBudget?.paymentType || 'hourly')
  const [minAmount, setMinAmount] = useState(currentBudget?.minAmount || '')
  const [maxAmount, setMaxAmount] = useState(currentBudget?.maxAmount || '')
  const [fixedAmount, setFixedAmount] = useState(currentBudget?.fixedAmount || '')

  useEffect(() => {
    setPaymentType(currentBudget?.paymentType || 'hourly')
    setMinAmount(currentBudget?.minAmount || '')
    setMaxAmount(currentBudget?.maxAmount || '')
    setFixedAmount(currentBudget?.fixedAmount || '')
  }, [currentBudget])

  useEffect(() => {
    setError('') // Reset error before running new validations

    if (paymentType === 'hourly') {
      const min = parseFloat(minAmount)
      const max = parseFloat(maxAmount)

      if (!minAmount || !maxAmount) {
        setError('Both "From" and "To" amounts are required.')
      } else if (isNaN(min) || isNaN(max)) {
        setError('Amounts must be valid numbers.')
      } else if (min < minJobPrice) {
        setError(`Minimum amount must be at least ${formatPriceWithUs(minJobPrice)}.`)
      } else if (min >= max) {
        setError('From amount must be less than To amount.')
      } else if (max > maxJobPrice) {
        setError(`Maximum amount cannot exceed ${formatPriceWithUs(maxJobPrice)}.`)
      }
    }

    if (paymentType === 'fixed') {
      const fixed = parseFloat(fixedAmount)

      if (!fixedAmount) {
        setError('Fixed amount is required.')
      } else if (isNaN(fixed)) {
        setError('Amount must be a valid number.')
      } else if (fixed < minJobPrice && fixed > 0) {
        setError(`Fixed amount must be at least ${formatPriceWithUs(minJobPrice)}.`)
      } else if (fixed > maxJobPrice) {
        setError(`Fixed amount cannot exceed ${formatPriceWithUs(maxJobPrice)}.`)
      }
    }
  }, [paymentType, minAmount, maxAmount, fixedAmount])

  const handleSave = () => {
    let budgetText = ''
    const updatedData = JSON.parse(localStorage.getItem('jobDetails') || '{}')

    if (paymentType === 'hourly') {
      budgetText = `${formatPriceWithUs(Number(minAmount))} - ${formatPriceWithUs(Number(maxAmount))} per hour`
      Object.assign(updatedData, {
        minAmount,
        maxAmount,
        fixedAmount: '0',
        paymentType: 'hourly',
        budget: budgetText
      })
    } else {
      budgetText = `Fixed price: ${formatPriceWithUs(Number(fixedAmount))}`
      Object.assign(updatedData, {
        fixedAmount,
        minAmount: '0',
        maxAmount: '0',
        paymentType: 'fixed',
        budget: budgetText
      })
    }

    localStorage.setItem('jobDetails', JSON.stringify(updatedData))
    onSave(updatedData)
    onClose()
    setError('')
  }

  const handleNumberInput = (value: string, setter: (val: string) => void) => {
    setter(value.replace(/^0+(?=\d)/, ''))
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} header="Edit Job Budget">
      <div className="space-y-4 p-4">
        <RadioGroup
          value={paymentType}
          onValueChange={value => setPaymentType(value as 'hourly' | 'fixed')}
          className="grid grid-cols-2 gap-4"
        >
          {['hourly', 'fixed'].map(type => (
            <div key={type} className="relative">
              <div className="absolute top-4 right-4">
                <RadioGroupItem value={type} id={type} className="h-5 w-5" />
              </div>
              <Label
                htmlFor={type}
                className={cn(
                  'flex h-full w-full cursor-pointer flex-col rounded-lg border bg-white p-4',
                  paymentType === type ? 'ring-primary ring-2' : 'ring-muted ring-1'
                )}
              >
                <h2 className="py-5">{type === 'hourly' ? 'Price Range' : 'Fixed Price'}</h2>
              </Label>
            </div>
          ))}
        </RadioGroup>

        {paymentType === 'hourly' && (
          <div>
            <div className="mt-4 flex gap-4">
              <div className="space-y-2">
                <Label htmlFor="min-amount">From (NPR)</Label>
                <Input
                  id="min-amount"
                  type="number"
                  value={minAmount}
                  onChange={e => handleNumberInput(e.target.value, setMinAmount)}
                  placeholder={formatPriceWithUs(minJobPrice).toString()}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="max-amount">To (NPR)</Label>
                <Input
                  id="max-amount"
                  type="number"
                  value={maxAmount}
                  onChange={e => handleNumberInput(e.target.value, setMaxAmount)}
                  placeholder={formatPriceWithUs(maxJobPrice).toString()}
                />
              </div>
            </div>
            {error && <p className="mt-1 text-sm text-red-500">{error}</p>}
          </div>
        )}

        {paymentType === 'fixed' && (
          <div className="mt-4 space-y-4">
            <p className="text-muted-foreground text-sm">Set a fixed price or divide the project into milestones.</p>
            <div className="space-y-2">
              <Label htmlFor="fixed-amount">Fixed Price (NPR)</Label>
              <Input
                id="fixed-amount"
                type="number"
                value={fixedAmount}
                onChange={e => handleNumberInput(e.target.value, setFixedAmount)}
                placeholder={formatPriceWithUs(minJobPrice).toString()}
                className="max-w-50"
              />
              {error && <p className="text-sm text-red-500">{error}</p>}
            </div>
          </div>
        )}

        <div className="flex justify-end gap-2 pt-4">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={!!error}>
            Save
          </Button>
        </div>
      </div>
    </Modal>
  )
}
