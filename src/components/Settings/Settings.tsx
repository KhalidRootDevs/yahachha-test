'use client'

import { getSubscriptionAccess } from '@/app/subscriptionAccess'
import type { AppDispatch, RootState } from '@/store'
import { useGetAddressQuery } from '@/store/features/kyc-validation/kycApi'
import { setAddress } from '@/store/features/kyc-validation/kycSlice'
import { useRouter, useSearchParams } from 'next/navigation'
import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import SettingsInformation from './SettingsInformation'
import SettingTab from './SettingTab'

export interface TabOption {
  label: string
  value: string
  details: string
}

export default function Settings() {
  const { user }: any = useSelector((state: RootState) => state?.auth)
  const route = useRouter()
  const searchParams = useSearchParams()
  const search = searchParams.get('active')
  const [activeTab, setActiveTab] = useState(search || 'password')
  const { data: addressData, isLoading: addressLoading } = useGetAddressQuery({})
  const dispatch = useDispatch<AppDispatch>()
  const profileViews = getSubscriptionAccess()?.usageLimits?.profileViewsDays
  useEffect(() => {
    if (addressData?.length > 0) {
      dispatch(setAddress(addressData))
    }
  }, [addressData?.length])

  useEffect(() => {
    if (activeTab) {
      route.push(`?active=${activeTab}`)
    }
  }, [activeTab])

  let tabOptions: any[] = []

  if (user?.user?.role?.name === 'seller') {
    tabOptions = [
      { label: 'Password & Security', value: 'password', details: 'Manage Password & Security' },
      { label: 'KYC Verification', value: 'kyc-verification', details: 'Verify your account' },
      { label: 'Transactions', value: 'transactions', details: 'Payout' },
      { label: 'Withdraw', value: 'withdraw', details: 'withdraw' },
      ...(profileViews ? [{ label: 'Profile Visitors', value: 'Profile_Visitors', details: 'Profile Visitors Information' }] : []),
      { label: 'Subscription Plan', value: 'subscriptions-plan', details: 'Subscription Plan' },
      { label: 'Boost Profile', value: 'boost-profile', details: 'Boost your profile visibility' },
      { label: 'Project History', value: 'project-history', details: 'Project History' },
      { label: 'Notifications', value: 'notifications', details: 'Notifications' },
      { label: 'Device Login', value: 'device-login', details: 'Device Login' }
    ]
  } else if (user?.user?.role?.name === 'buyer') {
    tabOptions = [
      { label: 'Profile Verification', value: 'profile-verification', details: 'Profile Verification' },
      { label: 'Password & Security', value: 'password', details: 'Manage Password & Security' },
      // { label: 'Verification', value: 'verification', details: 'Verify your account' },
      { label: 'Edit Profile', value: 'edit-profile', details: 'Edit profile' },
      { label: 'Wallet', value: 'transactions', details: 'Wallet ' },
      { label: 'Withdraw', value: 'withdraw', details: 'withdraw' },
      { label: 'Project History', value: 'project-history', details: 'Project History' },
      { label: 'Notifications', value: 'notifications', details: 'Notifications' },
      { label: 'Device Login', value: 'device-login', details: 'Device Login' }
    ]
  }
  return (
    <div>
      <SettingsInformation
        name={user?.user?.name || 'User'}
        image={user?.user?.avatar || ''}
        details={tabOptions.find(i => i.value == activeTab)?.details || 'Manage account'}
        tab={'Settings'}
      />
      <section className="px-1 2xl:px-0">
        <SettingTab activeTab={activeTab} setActiveTab={setActiveTab} tabOptions={tabOptions} userType={user?.user?.role?.name} />
      </section>
    </div>
  )
}
