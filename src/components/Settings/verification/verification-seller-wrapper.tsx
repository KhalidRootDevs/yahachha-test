import LogoLoader from '@/components/custom/loader'
import { useGetKycQuery } from '@/store/features/kyc-validation/kycApi'
import VerificationSeller from './verification-seller'

const VerificationSellerWrapper = () => {
  const { data: verificationFormData, isLoading: verificationLoading } = useGetKycQuery(
    {},
    { refetchOnMountOrArgChange: true, refetchOnFocus: true }
  )

  if (verificationLoading) {
    return <LogoLoader className="flex min-h-[calc(100vh-220px)] items-center justify-center" />
  }
  return <VerificationSeller formData={verificationFormData} />
}

export default VerificationSellerWrapper
