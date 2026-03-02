'use client'

import LogoLoader from '@/components/custom/loader'
import { useGetSingleContractQuery } from '@/store/features/contract/contractApi'
import ClientDetails from './ClientDetails'
import ContractDetails from './ContractDetails'
import { useSocketNotificationAndSound } from '@/utils/socket-info/socket-notification-and-sound'

export default function ContractDetailsHome({ id }: { id: string }) {
  const { data: getSingleContracts, isLoading, refetch } = useGetSingleContractQuery(id, { skip: !id })
  // ==========notifimation get then refetch data=======
  useSocketNotificationAndSound(refetch)
  // ==========notifimation get then refetch data=======
  if (isLoading) {
    return <LogoLoader />
  }
  return (
    <div className="grid grid-cols-8 gap-8 md:gap-0">
      <div className="order-2 col-span-8 md:order-0 md:col-span-6">
        <ContractDetails contactDetails={getSingleContracts} />
      </div>
      <div className="order-1 col-span-8 border-b-[0.5px] px-4 pb-4 md:order-0 md:col-span-2 md:border-none">
        <ClientDetails
          buyerInfo={getSingleContracts?.buyer}
          contractId={getSingleContracts?.id}
          paymentType={getSingleContracts?.paymentType}
          status={getSingleContracts?.status}
          vatRequired={getSingleContracts?.vatRequired}
        />
      </div>
    </div>
  )
}
