import { useResponseTimeQuery } from '@/store/features/proposal/projectProposalApi'
import { Timer } from 'lucide-react'
import React from 'react'

export default function BuyerResponseTimeSection({ buyerId }: { buyerId: string }) {
  const { data: responseTime, error } = useResponseTimeQuery(buyerId, { skip: !buyerId })
  if (error) {
    return null
  }

  return responseTime?.time ? (
    <div className="flex items-center space-x-2">
      <Timer width={20} height={20} />
      <p className="text-xl font-semibold text-[#3F3F46]">
        Buyer Response Time: <span className="text-[#4B5563]">{responseTime?.time}</span>
      </p>
    </div>
  ) : null
}
