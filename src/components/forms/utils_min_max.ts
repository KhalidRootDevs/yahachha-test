import { GetSettings } from '@/lib/getSettingsData'
import { formatPriceWithUs } from '@/lib/utils'
import { PriceSetting } from '@/types'
import { JOB } from './constants'

const selectedSettings = GetSettings(['amountMin', 'amountMax']) ?? {}
export const projectProposalSetting: PriceSetting = {
  minPrice: selectedSettings.amountMin || 0, // min price in 100
  maxPrice: selectedSettings.amountMax || 0 // 25k proposal in max price
}

export const validateStepFields = async (fields: string[], trigger: any): Promise<boolean> => {
  return await trigger(fields as any, { shouldFocus: true })
}

export const validateSubCategories = (
  currentStep: number,
  categoryData: any,
  subCategories: any[],
  setError: any,
  clearErrors: any
): boolean => {
  if (currentStep === 1) {
    if (categoryData?.value && (!subCategories || subCategories.length === 0)) {
      setError('subCategories', {
        type: 'manual',
        message: 'At least one skill is required'
      })
      return false
    } else {
      clearErrors('subCategories')
    }
  }
  return true
}
export const validateHourlyRates = (
  minAmount: number,
  maxAmount: number,
  setError: any,
  clearErrors: any,
  validateNumericInput: any
): boolean => {
  let valid = true
  clearErrors('fixedAmount')

  const { MIN, MAX } = JOB.PRICE

  if (minAmount < MIN) {
    setError('minAmount', { type: 'manual', message: `Minimum price must be at least ${formatPriceWithUs(MIN)}` })
    valid = false
  } else if (!validateNumericInput(minAmount)) {
    setError('minAmount', { type: 'manual', message: 'Please enter a valid positive number' })
    valid = false
  } else if (minAmount > MAX) {
    setError('minAmount', { type: 'manual', message: `Minimum price must not exceed ${formatPriceWithUs(MAX)}` })
    valid = false
  } else {
    clearErrors('minAmount')
  }

  if (maxAmount < MIN) {
    setError('maxAmount', { type: 'manual', message: `Maximum price must be at least ${formatPriceWithUs(MIN)}` })
    valid = false
  } else if (!validateNumericInput(maxAmount)) {
    setError('maxAmount', { type: 'manual', message: 'Please enter a valid positive number' })
    valid = false
  } else if (maxAmount > MAX) {
    setError('maxAmount', { type: 'manual', message: `Maximum price must not exceed ${formatPriceWithUs(MAX)}` })
    valid = false
  } else if (minAmount >= maxAmount) {
    setError('maxAmount', { type: 'manual', message: 'Maximum must be greater than minimum' })
    valid = false
  } else if (minAmount >= maxAmount) {
    setError('maxAmount', { type: 'manual', message: 'Maximum must be greater than minimum' })
    valid = false
  } else {
    clearErrors('maxAmount')
  }

  return valid
}

export const validateFixedAmount = (fixedAmount: number, setError: any, clearErrors: any, validateNumericInput: any): boolean => {
  clearErrors(['minAmount', 'maxAmount'])

  const { MIN, MAX } = JOB.PRICE

  if (fixedAmount < MIN) {
    setError('fixedAmount', { type: 'manual', message: `Fixed amount must be at least ${formatPriceWithUs(MIN)}` })
    return false
  } else if (!validateNumericInput(fixedAmount)) {
    setError('fixedAmount', { type: 'manual', message: 'Please enter a valid positive number' })
    return false
  } else if (fixedAmount > MAX) {
    setError('fixedAmount', { type: 'manual', message: `Fixed amount must not exceed ${formatPriceWithUs(MAX)}` })
    return false
  } else {
    clearErrors('fixedAmount')
  }

  return true
}
