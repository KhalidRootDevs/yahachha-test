import { AdminHistoryModal } from '@/app/(admin)/admin/_components/admin-history/admin-history-modal'
import Modal from '@/components/custom/modal'
import { bankOptions } from '@/components/Settings/verification/bank-data'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import {
  Building2,
  CheckCircle,
  Clock,
  CreditCard,
  Facebook,
  FileText,
  Globe,
  Instagram,
  Linkedin,
  MapPin,
  Twitter,
  User,
  XCircle
} from 'lucide-react'
import KycApplicationImagePreview from './kyc-application-image-preview'

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  })
}
export const normalizeUrl = (url?: string) => {
  if (!url) return ''
  return url.startsWith('http://') || url.startsWith('https://') ? url : `https://${url}`
}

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

const KycApplicationModal = ({
  isOpen,
  onClose,
  data,
  setActionType,
  setOpen
}: {
  isOpen: boolean
  onClose: any
  data: any
  setActionType: any
  setOpen: any
}) => {
  const isIndividual = data?.verificationType === 'individual'
  const isSeller = !!data?.sellerId

  // handlers:
  const handleApprove = () => {
    setActionType('approve')
    setOpen(true)
    onClose(false)
  }

  const handleReject = () => {
    setActionType('reject')
    setOpen(true)
    onClose(false)
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} header="Application Details" contentClass="md:min-w-5xl max-h-[90vh] overflow-y-auto">
      <div className="mx-auto mt-5 max-w-7xl space-y-6">
        <div className="rounded-lg border bg-white p-6 shadow-sm">
          {/* Header */}
          <div className="flex items-start justify-between">
            <div className="flex flex-col gap-8">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">{isIndividual ? data?.name : data?.businessName}</h1>
                <p className="mt-1 flex items-center text-gray-600">
                  {isIndividual ? <User className="mr-2 h-4 w-4" /> : <Building2 className="mr-2 h-4 w-4" />}
                  {isIndividual ? 'Individual Verification' : 'Business Verification'}
                </p>
                <p className="mt-1 text-sm text-gray-500">Applied on {formatDate(data?.createdAt)}</p>
              </div>
              <div className=" ">
                {getStatusBadge(data?.applicationStatus)}
                {data?.reject_reason && (
                  <div className="pt-2">
                    {/* <span className="text-sm font-medium text-red-600">Rejection Note:</span> */}
                    <p className="mt-1 rounded-md border border-red-200 bg-red-50 p-2 text-sm text-red-600">
                      <span className="font-bold">Rejection Note: </span> {data.reject_reason}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* profile  section */}
        <div className="grid grid-cols-1 gap-6">
          {/* Personal/Business Information */}
          <div className={`space-y-6`}>
            {/* Basic Information */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  {isIndividual ? <User className="mr-2 h-5 w-5" /> : <Building2 className="mr-2 h-5 w-5" />}
                  {isIndividual ? 'Personal Information' : 'Business Information'}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {isIndividual ? (
                  isSeller ? (
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                      <div>
                        <label className="text-sm font-medium text-gray-500">Full Name</label>
                        <p className="text-gray-900">{data?.name}</p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-500">Date of Birth</label>
                        <p className="text-gray-900">{formatDate(data?.dateOfBirth)}</p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-500">Gender</label>
                        <p className="text-gray-900 capitalize">{data?.gender}</p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-500">Document Type</label>
                        <p className="text-gray-900 capitalize">{data?.documentType}</p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-500">Document Number</label>
                        <p className="text-gray-900">{data?.documentationNumber}</p>
                      </div>
                      {data?.panVatNumber && (
                        <div>
                          <label className="text-sm font-medium text-gray-500">PAN/VAT Number</label>
                          <p className="text-gray-900">{data?.panVatNumber}</p>
                        </div>
                      )}

                      {data?.panVatCertificate && (
                        <div className="md:col-span-2">
                          <KycApplicationImagePreview title={'PAN/VAT Certification'} id={data?.panVatCertificate} />
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                      {data?.name && (
                        <div>
                          <label className="text-sm font-medium text-gray-500">Full Name</label>
                          <p className="text-gray-900">{data?.name}</p>
                        </div>
                      )}

                      {data?.gender && (
                        <div>
                          <label className="text-sm font-medium text-gray-500">Gender</label>
                          <p className="text-gray-900 capitalize">{data?.gender}</p>
                        </div>
                      )}
                      {data?.bio && (
                        <div className="md:col-span-2">
                          <label className="text-sm font-medium text-gray-500">Bio</label>
                          <p className="text-gray-900 capitalize">{data?.bio}</p>
                        </div>
                      )}
                    </div>
                  )
                ) : // for seller
                isSeller ? (
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div>
                      <label className="text-sm font-medium text-gray-500">Business Name</label>
                      <p className="text-gray-900">{data?.businessName}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-500">Registration Number</label>
                      <p className="text-gray-900">{data?.companyRegistrationNumber}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-500">Business Type</label>
                      <p className="text-gray-900 capitalize">{data?.businessType}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-500">PAN/VAT Number</label>
                      <p className="text-gray-900">{data?.businessPanVatNumber}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-500">Authorized Person</label>
                      <p className="text-gray-900">{data?.authorizedPersonName}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-500">ID Type</label>
                      <p className="text-gray-900 capitalize">{data?.authorizedPersonIdType}</p>
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    {data?.businessName && (
                      <div>
                        <label className="text-sm font-semibold text-gray-500">Business Name</label>
                        <p className="text-gray-900">{data?.businessName}</p>
                      </div>
                    )}

                    {data?.businessType && (
                      <div>
                        <label className="text-sm font-semibold text-gray-500">Business Type</label>
                        <p className="text-gray-900 capitalize">{data?.businessType}</p>
                      </div>
                    )}

                    {data?.companyDescription && (
                      <div className="md:col-span-2">
                        <label className="text-sm font-semibold text-gray-500">Company Description</label>
                        <p className="text-gray-900">{data?.companyDescription}</p>
                      </div>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Address Information */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <MapPin className="mr-2 h-5 w-5" />
                  Address Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <h4 className="mb-3 font-medium text-gray-900">Temporary Address</h4>
                  <div className="grid grid-cols-1 gap-4 text-sm md:grid-cols-2">
                    <div>
                      <label className="text-gray-500">Province</label>
                      <p className="text-gray-900">{data?.tempProvince?.name ? data?.tempProvince?.name : 'N/A'}</p>
                    </div>
                    <div>
                      <label className="text-gray-500">District</label>
                      <p className="text-gray-900">{data?.tempDistrict?.name ? data?.tempDistrict?.name : 'N/A'}</p>
                    </div>
                    <div>
                      <label className="text-gray-500">Municipality.</label>
                      <p className="text-gray-900">{data?.tempMunicipality?.name ? data?.tempMunicipality?.name : 'N/A'}</p>
                    </div>
                    <div>
                      <label className="text-gray-500">Ward No.</label>
                      <p className="text-gray-900">{data?.tempWardNo ? data?.tempWardNo : 'N/A'}</p>
                    </div>
                    <div>
                      <label className="text-gray-500">House No.</label>
                      <p className="text-gray-900">{data?.tempHouseNo ? data?.tempHouseNo : 'N/A'}</p>
                    </div>
                    <div className="md:col-span-2">
                      <label className="text-gray-500">Nearby Landmark</label>
                      <p className="text-gray-900">{data?.tempNearbyLandmark ? data?.tempNearbyLandmark : 'N/A'}</p>
                    </div>
                  </div>
                </div>

                <Separator />

                <div>
                  <h4 className="mb-3 font-medium text-gray-900">
                    Permanent Address
                    {data?.sameAsTemp && (
                      <Badge variant="secondary" className="ml-2">
                        Same as temporary
                      </Badge>
                    )}
                  </h4>
                  <div className="grid grid-cols-1 gap-4 text-sm md:grid-cols-2">
                    <div>
                      <label className="text-gray-500">Province</label>
                      <p className="text-gray-900">{data?.permProvince?.name ? data?.permProvince?.name : 'N/A'}</p>
                    </div>
                    <div>
                      <label className="text-gray-500">District</label>
                      <p className="text-gray-900">{data?.permDistrict?.name ? data?.permDistrict?.name : 'N/A'}</p>
                    </div>
                    <div>
                      <label className="text-gray-500">Municipality.</label>
                      <p className="text-gray-900">{data?.permMunicipality?.name ? data?.permMunicipality?.name : 'N/A'}</p>
                    </div>
                    <div>
                      <label className="text-gray-500">Ward No.</label>
                      <p className="text-gray-900">{data?.permWardNo ? data?.permWardNo : 'N/A'}</p>
                    </div>
                    <div>
                      <label className="text-gray-500">House No.</label>
                      <p className="text-gray-900">{data?.permHouseNo ? data?.permHouseNo : 'N/A'}</p>
                    </div>
                    <div className="md:col-span-2">
                      <label className="text-gray-500">Nearby Landmark</label>
                      <p className="text-gray-900">{data?.permNearbyLandmark ? data?.permNearbyLandmark : 'N/A'}</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Bank Information */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <CreditCard className="mr-2 h-5 w-5" />
                  Bank Information
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div>
                    <label className="text-sm font-medium text-gray-500">Bank Name</label>
                    <p className="text-gray-900">
                      {bankOptions.find(option => option.value === data?.bankName)?.name || data?.bankName || 'N/A'}
                    </p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Branch Name</label>
                    <p className="text-gray-900">{data?.branchName}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Account Holder</label>
                    <p className="text-gray-900">{data?.accountHolderName}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Account Number</label>
                    <p className="font-mono text-gray-900">
                      {/* {'*'.repeat(data?.accountNumber?.length - 4) + data?.accountNumber?.slice(-4)} */}
                      {data?.accountNumber}
                    </p>
                  </div>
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
                  <CardTitle className="flex items-center">
                    <FileText className="mr-2 h-5 w-5" />
                    Documents
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {isIndividual ? (
                    <>
                      <KycApplicationImagePreview title={'ID Front'} id={data?.frontImage} />
                      <KycApplicationImagePreview title={'ID Back'} id={data?.backImage} />
                      <KycApplicationImagePreview title={'Selfie'} id={data?.selfieImage} />
                    </>
                  ) : (
                    <>
                      <KycApplicationImagePreview title={'Registration Certificate'} id={data?.companyRegCertificate} />
                      <KycApplicationImagePreview title={'PAN/VAT Certificate'} id={data?.businessPanVatCertificate} />
                      <KycApplicationImagePreview title={'Representative ID Front'} id={data?.representativeIdFront} />
                      <KycApplicationImagePreview title={'Representative ID Back'} id={data?.representativeIdBack} />
                      <KycApplicationImagePreview title={'Board Resolution'} id={data?.companyBoardMinute} />
                    </>
                  )}
                </CardContent>
              </Card>

              {/* Social Media */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Globe className="mr-2 h-5 w-5" />
                    Social Media
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {data?.linkedin && (
                    <div className="flex items-center space-x-2">
                      <Linkedin className="h-4 w-4 text-blue-600" />
                      <a
                        href={normalizeUrl(data?.linkedin)}
                        className="text-sm text-blue-600 hover:underline"
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        LinkedIn
                      </a>
                    </div>
                  )}
                  {data?.facebook && (
                    <div className="flex items-center space-x-2">
                      <Facebook className="h-4 w-4 text-blue-600" />
                      <a
                        href={normalizeUrl(data?.facebook)}
                        className="text-sm text-blue-600 hover:underline"
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Facebook
                      </a>
                    </div>
                  )}
                  {data?.instagram && (
                    <div className="flex items-center space-x-2">
                      <Instagram className="h-4 w-4 text-pink-600" />
                      <a
                        href={normalizeUrl(data?.instagram)}
                        className="text-sm text-pink-600 hover:underline"
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Instagram
                      </a>
                    </div>
                  )}
                  {data?.twitter && (
                    <div className="flex items-center space-x-2">
                      <Twitter className="h-4 w-4 text-blue-400" />
                      <a
                        href={normalizeUrl(data?.twitter)}
                        className="text-sm text-blue-400 hover:underline"
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Twitter
                      </a>
                    </div>
                  )}
                  {data?.portfolio && (
                    <div className="flex items-center space-x-2">
                      <Globe className="h-4 w-4 text-gray-600" />
                      <a
                        href={normalizeUrl(data?.portfolio)}
                        className="text-sm text-gray-600 hover:underline"
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Portfolio
                      </a>
                    </div>
                  )}
                  {!data?.linkedin && !data?.facebook && !data?.instagram && !data?.twitter && !data?.portfolio && (
                    <p className="text-sm text-gray-500">No social media links provided</p>
                  )}
                </CardContent>
              </Card>
            </div>
          )}
        </div>
        {data.admin_history.length > 0 && <AdminHistoryModal adminHistory={data?.admin_history} mode="page" />}
        {/* action buttons */}
        {data?.applicationStatus == 'applied' && (
          <div className="flex items-center justify-end gap-2">
            <Button onClick={handleApprove}>Approve</Button>
            <Button onClick={handleReject} variant="outline">
              Reject
            </Button>
          </div>
        )}
      </div>
    </Modal>
  )
}

export default KycApplicationModal
