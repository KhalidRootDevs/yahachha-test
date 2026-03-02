export type PaymentType = 'cash_payment' | 'khalti' | 'paypal'

export type ContentType = 'milestone' | 'contract' | 'subscription' | 'boost' | 'connects' | 'boost-job' // == bids

export interface TransactionMilestone {
  label: string
  amount: number
}

export interface ServiceCharge {
  label: string
  amount: number
}

export interface PaymentSettings {
  transactionFee: number
}

export interface ProjectData {
  id: string
  title: string
  category?: {
    cashPayment: boolean
  }
}

export interface ContractData {
  id: string
  title: string
  amount: number
  project: ProjectData
  cashPayment: boolean
  platformFees: number
}

export interface SubscriptionData {
  id: string
  title: string
  salePrice: number
  platformFees: number
}

export interface BoostData {
  id: string
  amount: number
  platformFees: number
}

export interface ConnectsData {
  total: number
  rate: number
  connect: number
  currency: string
  platformFees: number
}

export interface BoostJobData {
  id: string
  title: string
  amount: number
  platformFees: number
}

export type PaymentData = ContractData | SubscriptionData | BoostData | ConnectsData | BoostJobData

export interface TransactionDetails {
  contentType: ContentType
  currency: string
  title: string
  selectedPayment: PaymentType
  cashPayment: boolean
  date: string
  time: string
  milestones?: TransactionMilestone[]
  amount?: number
  subtotal: number
  serviceCharge?: ServiceCharge
  projectTitle?: string
  govtVat?: string
}

export interface ApiResponse<T = any> {
  success: 'SUCCESS' | 'ERROR'
  status_code: number
  data: T
  paymentUrl?: string
}

export interface PaymentParams {
  paymentType: ContentType
  id: string
}

export interface PaymentSearchParams {
  cp?: string
  budget?: string
  duration?: string
}
