import { StatusBadge } from '@/components/status-badge'

const ContractDetailsStatus = ({ status }: { status: string }) => {
  return <StatusBadge status={status} />
}

export default ContractDetailsStatus
