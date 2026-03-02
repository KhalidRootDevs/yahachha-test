import { normalizeUrl } from '@/components/tables/kyc/kyc-application-details-modal'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { useAuth } from '@/hooks/use-auth'
import {
  Building2,
  CheckCircle,
  Clock,
  CreditCard,
  Eye,
  EyeOff,
  Facebook,
  FileText,
  Globe,
  Info,
  Instagram,
  Linkedin,
  MapPin,
  Pencil,
  Twitter,
  User,
  XCircle
} from 'lucide-react'
import { SetStateAction, useState } from 'react'
import { bankOptions } from './bank-data'

const getStatusBadge = (status: string) => {
  switch (status) {
    case 'approved':
      return (
        <Badge className="bg-green-100 text-green-800 hover:bg-green-100">
          <CheckCircle className="mr-1 h-3 w-3" />
          Approved
        </Badge>
      )
    case 'applied':
      return (
        <Badge className="bg-yellow-100 text-yellow-800 hover:bg-yellow-100">
          <Clock className="mr-1 h-3 w-3" />
          Applied
        </Badge>
      )
    case 'rejected':
      return (
        <Badge className="bg-red-100 text-red-800 hover:bg-red-100">
          <XCircle className="mr-1 h-3 w-3" />
          Rejected
        </Badge>
      )
    default:
      return <Badge variant="secondary">{status}</Badge>
  }
}

type Props = {
  formData: any
  hasVerificationType: boolean
  setShowForm: React.Dispatch<SetStateAction<boolean>>
  setIsEditing: React.Dispatch<SetStateAction<boolean>>
  setStep: React.Dispatch<SetStateAction<number>>
}
const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  })
}

const GetDocumentUploadStatus = ({ status }: any) => {
  return (
    <Badge variant="outline">
      <span className="text-xs text-nowrap">{status ? 'Uploaded' : 'Not Uploaded'}</span>
    </Badge>
  )
}

// Component for sensitive data with privacy toggle
const SensitiveDataField = ({
  label,
  value,
  isHidden,
  onToggle,
  maskLength = 8
}: {
  label: string
  value: string | undefined
  isHidden: boolean
  onToggle: () => void
  maskLength?: number
}) => {
  const displayValue = value || 'N/A'
  const maskedValue = 'X'.repeat(Math.min(maskLength, displayValue.length))

  return (
    <div className="flex items-center justify-between">
      <div className="flex-1">
        <label className="text-sm font-medium text-gray-500">{label}</label>
        <p className="font-mono text-gray-900">{isHidden ? maskedValue : displayValue}</p>
      </div>
      {/* <Button variant="ghost" size="sm" onClick={onToggle} className="ml-2 h-8 w-8 p-0">
        {isHidden ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
      </Button> */}
    </div>
  )
}

// Component for section privacy toggle
const SectionPrivacyToggle = ({ isHidden, onToggle, sectionName }: { isHidden: boolean; onToggle: () => void; sectionName: string }) => {
  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={onToggle}
      className="flex items-center gap-2 text-xs transition-colors hover:bg-gray-100 hover:text-gray-900"
    >
      {isHidden ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
      {isHidden ? `Show ${sectionName}` : `Hide ${sectionName}`}
    </Button>
  )
}
function formatBusinessType(value?: string) {
  if (!value) return ''
  return value.replace(/_/g, ' ').replace(/\b\w/g, char => char.toUpperCase())
}

const KycFormPreview = ({ formData, setShowForm, setIsEditing, hasVerificationType, setStep }: Props) => {
  const isIndividual = formData?.verificationType === 'individual'
  const isSeller = !!formData?.sellerId

  const { user } = useAuth()

  // Privacy state management
  const [privacyState, setPrivacyState] = useState({
    personalInfo: true, // hidden by default
    addressInfo: true,
    bankInfo: true,
    documents: false,
    socialMedia: false
  })

  const togglePrivacy = (section: keyof typeof privacyState) => {
    setPrivacyState(prev => ({
      ...prev,
      [section]: !prev[section]
    }))
  }

  return (
    <div className="min-h-screen p-2 md:bg-gray-50 md:p-6">
      <div className="mx-auto max-w-7xl space-y-6">
        <div className="@container rounded-lg border bg-white p-6 shadow-sm">
          {/* Header */}
          <div className="flex flex-wrap-reverse justify-between gap-2">
            <div className="flex flex-col gap-8">
              <div>
                <h1 className="text-lg font-bold text-gray-900 sm:text-2xl">{isIndividual ? formData?.name : formData?.businessName}</h1>
                <p className="text-gray-60 mt-1 flex items-center text-sm min-[350px]:text-base">
                  {isIndividual ? <User className="mr-2 h-4 w-4" /> : <Building2 className="mr-2 h-4 w-4" />}
                  {isIndividual ? 'Individual Verification' : 'Business Verification'}
                </p>
                <p className="mt-1 text-sm text-gray-500">Applied on {formatDate(formData?.createdAt)}</p>
              </div>
              <div className=" ">
                {getStatusBadge(formData?.applicationStatus)}
                {formData?.reject_reason && formData?.applicationStatus == 'rejected' && (
                  <div className="w-full space-y-2 pt-2 text-sm md:min-w-125">
                    <h6 className="font-semibold text-gray-500">Reject Reason </h6>
                    <p className="text-gray-900">{formData?.reject_reason}</p>
                  </div>
                )}
                {/* <p className="mt-2 text-sm text-gray-500">ID: {formData?.id} </p> */}
              </div>
            </div>
            {(formData?.applicationStatus === 'approved' ||
              formData?.applicationStatus === 'rejected' ||
              formData?.applicationStatus === 'draft') && (
              <div className="text-right">
                <Button
                  onClick={() => {
                    setIsEditing(true)
                    setShowForm(prev => !prev)
                    if (user?.type) {
                      setStep(2)
                    }
                  }}
                  variant="outline"
                >
                  <Pencil />
                  Edit
                </Button>
              </div>
            )}

            {/* waiting for admin approval  */}
            {formData?.applicationStatus === 'applied' && (
              <div className="text-right">
                <Badge variant="secondary" className="flex items-center gap-1 rounded-lg px-1.5 py-1 min-[350px]:gap-2 min-[350px]:px-3">
                  <Info className="size-3 text-white min-[400px]:size-4" />
                  <span className="text-[10px] text-white min-[400px]:text-sm">Wait for Admin Approval</span>
                </Badge>
              </div>
            )}
          </div>
        </div>

        {/* profile  section */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Personal/Business Information */}
          <div className={`space-y-6 ${isSeller ? 'lg:col-span-2' : 'lg:col-span-3'} `}>
            {/* Basic Information */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center">
                    {isIndividual ? <User className="mr-2 h-5 w-5" /> : <Building2 className="mr-2 h-5 w-5" />}
                    {isIndividual ? 'Personal Information' : 'Business Information'}
                  </CardTitle>{' '}
                  ,
                  <SectionPrivacyToggle
                    isHidden={privacyState.personalInfo}
                    onToggle={() => togglePrivacy('personalInfo')}
                    sectionName={isIndividual ? 'Personal Info' : 'Business Info'}
                  />
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {isIndividual ? (
                  isSeller ? (
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                      <SensitiveDataField
                        label="Full Name"
                        value={formData?.name}
                        isHidden={privacyState.personalInfo}
                        onToggle={() => togglePrivacy('personalInfo')}
                      />
                      <SensitiveDataField
                        label="Date of Birth"
                        value={formData?.dateOfBirth ? formatDate(formData?.dateOfBirth) : undefined}
                        isHidden={privacyState.personalInfo}
                        onToggle={() => togglePrivacy('personalInfo')}
                      />
                      <SensitiveDataField
                        label="Gender"
                        value={formData?.gender}
                        isHidden={privacyState.personalInfo}
                        onToggle={() => togglePrivacy('personalInfo')}
                      />
                      <SensitiveDataField
                        label="Document Type"
                        value={formData?.documentType}
                        isHidden={privacyState.personalInfo}
                        onToggle={() => togglePrivacy('personalInfo')}
                      />
                      <SensitiveDataField
                        label="Document Number"
                        value={formData?.documentationNumber}
                        isHidden={privacyState.personalInfo}
                        onToggle={() => togglePrivacy('personalInfo')}
                        maskLength={12}
                      />
                      <SensitiveDataField
                        label="PAN/VAT Number"
                        value={formData?.panVatNumber}
                        isHidden={privacyState.personalInfo}
                        onToggle={() => togglePrivacy('personalInfo')}
                        maskLength={10}
                      />
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                      <SensitiveDataField
                        label="Full Name"
                        value={formData?.name}
                        isHidden={privacyState.personalInfo}
                        onToggle={() => togglePrivacy('personalInfo')}
                      />
                      <SensitiveDataField
                        label="Gender"
                        value={formData?.gender}
                        isHidden={privacyState.personalInfo}
                        onToggle={() => togglePrivacy('personalInfo')}
                      />
                      <div className="md:col-span-2">
                        <label className="text-sm font-medium text-gray-500">Bio</label>
                        <p className="text-gray-900 capitalize">{privacyState.personalInfo ? 'XXXXXXXXXXXXXXX' : formData?.bio || 'N/A'}</p>
                      </div>
                    </div>
                  )
                ) : // for seller
                isSeller ? (
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <SensitiveDataField
                      label="Business Name"
                      value={formData?.businessName}
                      isHidden={privacyState.personalInfo}
                      onToggle={() => togglePrivacy('personalInfo')}
                    />
                    <SensitiveDataField
                      label="Registration Number"
                      value={formData?.companyRegistrationNumber}
                      isHidden={privacyState.personalInfo}
                      onToggle={() => togglePrivacy('personalInfo')}
                      maskLength={12}
                    />
                    <SensitiveDataField
                      label="Business Type"
                      value={formatBusinessType(formData?.businessType)}
                      isHidden={privacyState.personalInfo}
                      onToggle={() => togglePrivacy('personalInfo')}
                    />
                    <SensitiveDataField
                      label="PAN/VAT Number"
                      value={formData?.businessPanVatNumber}
                      isHidden={privacyState.personalInfo}
                      onToggle={() => togglePrivacy('personalInfo')}
                      maskLength={10}
                    />
                    <SensitiveDataField
                      label="Authorized Person"
                      value={formData?.authorizedPersonName}
                      isHidden={privacyState.personalInfo}
                      onToggle={() => togglePrivacy('personalInfo')}
                    />
                    <SensitiveDataField
                      label="ID Type"
                      value={formData?.authorizedPersonIdType}
                      isHidden={privacyState.personalInfo}
                      onToggle={() => togglePrivacy('personalInfo')}
                    />
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <SensitiveDataField
                      label="Business Name"
                      value={formData?.businessName}
                      isHidden={privacyState.personalInfo}
                      onToggle={() => togglePrivacy('personalInfo')}
                    />
                    <SensitiveDataField
                      label="Business Type"
                      value={formData?.businessType ? formatBusinessType(formData?.businessType) : undefined}
                      isHidden={privacyState.personalInfo}
                      onToggle={() => togglePrivacy('personalInfo')}
                    />
                    <div className="md:col-span-2">
                      <label className="text-sm font-semibold text-gray-500">Company Description</label>
                      <p className="text-gray-900">
                        {privacyState.personalInfo ? 'XXXXXXXXXXXXXXX' : formData?.companyDescription || 'N/A'}
                      </p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Address Information */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center">
                    <MapPin className="mr-2 h-5 w-5" />
                    Address Information
                  </CardTitle>
                  <SectionPrivacyToggle
                    isHidden={privacyState.addressInfo}
                    onToggle={() => togglePrivacy('addressInfo')}
                    sectionName="Address Info"
                  />
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <h4 className="mb-3 font-medium text-gray-900">Temporary Address</h4>
                  <div className="grid grid-cols-1 gap-4 text-sm md:grid-cols-2">
                    <SensitiveDataField
                      label="Province"
                      value={formData?.tempProvince?.name}
                      isHidden={privacyState.addressInfo}
                      onToggle={() => togglePrivacy('addressInfo')}
                    />
                    <SensitiveDataField
                      label="District"
                      value={formData?.tempDistrict?.name}
                      isHidden={privacyState.addressInfo}
                      onToggle={() => togglePrivacy('addressInfo')}
                    />
                    <SensitiveDataField
                      label="Municipality"
                      value={formData?.tempMunicipality?.name}
                      isHidden={privacyState.addressInfo}
                      onToggle={() => togglePrivacy('addressInfo')}
                    />
                    <SensitiveDataField
                      label="Ward No."
                      value={formData?.tempWardNo}
                      isHidden={privacyState.addressInfo}
                      onToggle={() => togglePrivacy('addressInfo')}
                    />
                    <SensitiveDataField
                      label="House No."
                      value={formData?.tempHouseNo}
                      isHidden={privacyState.addressInfo}
                      onToggle={() => togglePrivacy('addressInfo')}
                    />
                    <div className="md:col-span-2">
                      <label className="text-gray-500">Nearby Landmark</label>
                      <p className="text-gray-900">
                        {privacyState.addressInfo ? 'XXXXXXXXXXXXXXX' : formData?.tempNearbyLandmark || 'N/A'}
                      </p>
                    </div>
                  </div>
                </div>

                <Separator />

                <div>
                  <h4 className="mb-3 font-medium text-gray-900">
                    Permanent Address
                    {formData?.sameAsTemp && (
                      <Badge variant="secondary" className="ml-2">
                        Same as temporary
                      </Badge>
                    )}
                  </h4>
                  <div className="grid grid-cols-1 gap-4 text-sm md:grid-cols-2">
                    <SensitiveDataField
                      label="Province"
                      value={formData?.permProvince?.name}
                      isHidden={privacyState.addressInfo}
                      onToggle={() => togglePrivacy('addressInfo')}
                    />
                    <SensitiveDataField
                      label="District"
                      value={formData?.permDistrict?.name}
                      isHidden={privacyState.addressInfo}
                      onToggle={() => togglePrivacy('addressInfo')}
                    />
                    <SensitiveDataField
                      label="Municipality"
                      value={formData?.permMunicipality?.name}
                      isHidden={privacyState.addressInfo}
                      onToggle={() => togglePrivacy('addressInfo')}
                    />
                    <SensitiveDataField
                      label="Ward No."
                      value={formData?.permWardNo}
                      isHidden={privacyState.addressInfo}
                      onToggle={() => togglePrivacy('addressInfo')}
                    />
                    <SensitiveDataField
                      label="House No."
                      value={formData?.permHouseNo}
                      isHidden={privacyState.addressInfo}
                      onToggle={() => togglePrivacy('addressInfo')}
                    />
                    <div className="md:col-span-2">
                      <label className="text-gray-500">Nearby Landmark</label>
                      <p className="text-gray-900">
                        {privacyState.addressInfo ? 'XXXXXXXXXXXXXXX' : formData?.permNearbyLandmark || 'N/A'}
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Bank Information */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center">
                    <CreditCard className="mr-2 h-5 w-5" />
                    Bank Information
                  </CardTitle>
                  <SectionPrivacyToggle
                    isHidden={privacyState.bankInfo}
                    onToggle={() => togglePrivacy('bankInfo')}
                    sectionName="Bank Info"
                  />
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <SensitiveDataField
                    label="Bank Name"
                    value={bankOptions.find(option => option.value === formData?.bankName)?.name || formData?.bankName || 'N/A'}
                    isHidden={privacyState.bankInfo}
                    onToggle={() => togglePrivacy('bankInfo')}
                  />
                  <SensitiveDataField
                    label="Branch Name"
                    value={formData?.branchName}
                    isHidden={privacyState.bankInfo}
                    onToggle={() => togglePrivacy('bankInfo')}
                  />
                  <SensitiveDataField
                    label="Account Holder"
                    value={formData?.accountHolderName}
                    isHidden={privacyState.bankInfo}
                    onToggle={() => togglePrivacy('bankInfo')}
                  />
                  <SensitiveDataField
                    label="Account Number"
                    value={formData?.accountNumber}
                    isHidden={privacyState.bankInfo}
                    onToggle={() => togglePrivacy('bankInfo')}
                    maskLength={16}
                  />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          {isSeller && (
            <div className="space-y-6">
              {/* Documents */}
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center">
                      <FileText className="mr-2 h-5 w-5" />
                      Documents
                    </CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  {isIndividual ? (
                    <>
                      <div className="flex items-center justify-between rounded bg-gray-50 p-2">
                        <span className="text-sm">ID Front</span>
                        <GetDocumentUploadStatus status={formData?.frontImage} />
                      </div>
                      <div className="flex items-center justify-between rounded bg-gray-50 p-2">
                        <span className="text-sm">ID Back</span>
                        <GetDocumentUploadStatus status={formData?.backImage} />
                      </div>
                      <div className="flex items-center justify-between rounded bg-gray-50 p-2">
                        <span className="text-sm">Selfie</span>
                        <GetDocumentUploadStatus status={formData?.selfieImage} />
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="flex items-center justify-between rounded bg-gray-50 p-2">
                        <span className="text-sm">Registration Certificate</span>
                        <GetDocumentUploadStatus status={formData?.companyRegCertificate} />
                      </div>
                      <div className="flex items-center justify-between rounded bg-gray-50 p-2">
                        <span className="text-sm">PAN/VAT Certificate</span>
                        <GetDocumentUploadStatus status={formData?.businessPanVatCertificate} />
                      </div>
                      <div className="flex items-center justify-between rounded bg-gray-50 p-2">
                        <span className="text-sm">Representative ID Front</span>
                        <GetDocumentUploadStatus status={formData?.representativeIdFront} />
                      </div>
                      <div className="flex items-center justify-between rounded bg-gray-50 p-2">
                        <span className="text-sm">Representative ID Back</span>
                        <GetDocumentUploadStatus status={formData?.representativeIdBack} />
                      </div>
                      <div className="flex items-center justify-between rounded bg-gray-50 p-2">
                        <span className="text-sm">Board Resolution</span>
                        <GetDocumentUploadStatus status={formData?.companyBoardMinute} />
                      </div>
                    </>
                  )}
                </CardContent>
              </Card>

              {/* Social Media */}
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center">
                      <Globe className="mr-2 h-5 w-5" />
                      Social Media
                    </CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  {privacyState.socialMedia ? (
                    <p className="text-sm text-gray-500">Social media links are hidden</p>
                  ) : (
                    <>
                      {formData?.linkedin && (
                        <div className="flex items-center space-x-2">
                          <Linkedin className="h-4 w-4 text-blue-600" />
                          <a
                            href={normalizeUrl(formData?.linkedin)}
                            className="text-sm text-blue-600 hover:underline"
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            LinkedIn
                          </a>
                        </div>
                      )}
                      {formData?.facebook && (
                        <div className="flex items-center space-x-2">
                          <Facebook className="h-4 w-4 text-blue-600" />
                          <a
                            href={normalizeUrl(formData?.facebook)}
                            className="text-sm text-blue-600 hover:underline"
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            Facebook
                          </a>
                        </div>
                      )}
                      {formData?.instagram && (
                        <div className="flex items-center space-x-2">
                          <Instagram className="h-4 w-4 text-pink-600" />
                          <a
                            href={normalizeUrl(formData?.instagram)}
                            className="text-sm text-pink-600 hover:underline"
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            Instagram
                          </a>
                        </div>
                      )}
                      {formData?.twitter && (
                        <div className="flex items-center space-x-2">
                          <Twitter className="h-4 w-4 text-blue-400" />
                          <a
                            href={normalizeUrl(formData?.twitter)}
                            className="text-sm text-blue-400 hover:underline"
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            Twitter
                          </a>
                        </div>
                      )}
                      {formData?.portfolio && (
                        <div className="flex items-center space-x-2">
                          <Globe className="h-4 w-4 text-gray-600" />
                          <a
                            href={normalizeUrl(formData?.portfolio)}
                            className="text-sm text-gray-600 hover:underline"
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            Portfolio
                          </a>
                        </div>
                      )}
                      {!formData?.linkedin && !formData?.facebook && !formData?.instagram && !formData?.twitter && !formData?.portfolio && (
                        <p className="text-sm text-gray-500">No social media links provided</p>
                      )}
                    </>
                  )}
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default KycFormPreview
