import LogoLoader from '@/components/custom/loader'
import { useGetKycQuery } from '@/store/features/kyc-validation/kycApi'
import VerificationBuyer from './verification-buyer'

const VerificationBuyerWrapper = () => {
  const { data: verificationFormData, isLoading: verificationLoading } = useGetKycQuery(
    {},
    { refetchOnMountOrArgChange: true, refetchOnFocus: true }
  )

  if (verificationLoading) {
    return <LogoLoader className="flex min-h-[calc(100vh-220px)] items-center justify-center" />
  }
  return <VerificationBuyer formData={verificationFormData} />
}

export default VerificationBuyerWrapper
