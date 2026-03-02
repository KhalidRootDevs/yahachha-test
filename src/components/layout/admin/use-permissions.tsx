'use client'

import { checkMultipleServicesAccess, ServiceProps } from '@/app/(admin)/permission/permission'
import { useEffect, useState } from 'react'

export function usePermissions() {
  const [permissions, setPermissions] = useState<Record<string, { status: boolean; message: string }>>({})
  const [isLoaded, setIsLoaded] = useState(false)

  useEffect(() => {
    const loadPermissions = () => {
      const serviceMap: Record<string, string> = {
        Category: 'Categories',
        Banners: 'Banner',
        Blog: 'Blog',
        Notifications: 'Notifications',
        buyer: 'Buyer',
        seller: 'Seller',
        kyc: 'Kyc Verification',
        Admins: 'Admin',
        'Payment (Bill)': 'Payment (Bill)',
        Subscription: 'Subscription',
        'Subscription Payment': 'Subscription Payment',
        'Boost Profile': 'Boost Profile',
        'Boost Project': 'Boost Project',
        'Bid Points': 'Bid Points',
        Commissions: 'Commissions',
        Payout: 'Payout',
        Dispute: 'Dispute',
        Contacts: 'Contact',
        faq: 'FAQ',
        'All Job': 'All Job',
        Proposal: 'All Proposals',
        'Chat Monitoring': 'Chat Monitoring',
        'System Logs': 'System Logs',
        Address: 'Address'
      }

      const checkMultipleServices = checkMultipleServicesAccess(Object.keys(serviceMap) as ServiceProps[], 'view')
      const dashboard = checkMultipleServicesAccess(['Dashboard'], 'view')

      setPermissions({
        ...checkMultipleServices,
        ...dashboard
      })
      setIsLoaded(true)
    }

    loadPermissions()

    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'upa') {
        loadPermissions()
      }
    }

    window.addEventListener('storage', handleStorageChange)

    const handlePermissionUpdate = () => {
      loadPermissions()
    }

    window.addEventListener('permissionsUpdated', handlePermissionUpdate)

    return () => {
      window.removeEventListener('storage', handleStorageChange)
      window.removeEventListener('permissionsUpdated', handlePermissionUpdate)
    }
  }, [])

  return { permissions, isLoaded }
}

export function useMenuPermissions() {
  const { permissions, isLoaded } = usePermissions()
  const [settingsPermission, setSettingsPermission] = useState<{ key: string; value: string } | null>(null)

  const serviceMap: Record<string, string> = {
    Category: 'Categories',
    Banners: 'Banner',
    Blog: 'Blog',
    Notifications: 'Notifications',
    buyer: 'Buyer',
    seller: 'Seller',
    kyc: 'Kyc Verification',
    Admins: 'Admin',
    'Payment (Bill)': 'Payment (Bill)',
    Subscription: 'Subscription',
    'Subscription Payment': 'Subscription Payment',
    'Boost Profile': 'Boost Profile',
    'Boost Project': 'Boost Project',
    'Bid Points': 'Bid Points',
    Commissions: 'Commissions',
    Payout: 'Payout',
    Dispute: 'Dispute',
    Contacts: 'Contact',
    faq: 'FAQ',
    'All Job': 'All Job',
    Proposal: 'All Proposals',
    'Chat Monitoring': 'Chat Monitoring',
    'System Logs': 'System Logs',
    Address: 'Address'
  }

  useEffect(() => {
    if (isLoaded) {
      const settingsServiceMap = {
        'General Settings': 'general',
        'Payment Settings': 'payment',
        'Logo & Branding': 'logo',
        'Social Links': 'social',
        'App Settings': 'app',
        'Company Address': 'address',
        'Legal Documents': 'legal',
        'Platform Settings': 'Platform Settings',
        'Top Seller Conditions': 'topseller',
        Bids: 'bids',
        'Google Maps Settings': 'google-maps'
      }

      // Check if user has access to any settings service
      for (const [service, code] of Object.entries(settingsServiceMap)) {
        if (permissions[service]?.status) {
          setSettingsPermission({ key: service, value: code })
          return
        }
      }
      setSettingsPermission(null)
    }
  }, [permissions, isLoaded])

  const checkMenuPermission = (permissionName: string) => {
    if (!isLoaded) return false

    const serviceKey = Object.keys(serviceMap).find(key => serviceMap[key] === permissionName)
    if (serviceKey && permissions[serviceKey]?.status) {
      return true
    }
    return false
  }

  const checkSubAllActive = (links: { label: string }[]) => {
    if (!isLoaded) return false
    return links.some(link => checkMenuPermission(link.label))
  }

  const hasSettingsAccess = () => {
    return settingsPermission !== null
  }

  return { checkMenuPermission, checkSubAllActive, hasSettingsAccess, isLoaded, permissions }
}
