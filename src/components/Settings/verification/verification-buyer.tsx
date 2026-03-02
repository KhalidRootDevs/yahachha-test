import { Card, CardContent } from '@/components/ui/card'
import { useAppSelector } from '@/hooks/use-store'
import { useState } from 'react'
import VerificationBuyerForm from '../verification-buyer-form'
import KycFormPreview from './kyc-form-preview'

const VerificationBuyer = ({ formData }: any) => {
  const [showForm, setShowForm] = useState(formData ? false : true)
  const [isEditing, setIsEditing] = useState(false)
  const [step, setStep] = useState(1)
  const { user } = useAppSelector(state => state.auth)

  const hasVerificationType = user?.user?.buyer?.type

  return (
    <Card className="py-2 md:py-4 lg:py-6">
      <CardContent className="space-y-2 rounded-lg bg-white p-2 sm:p-5">
        <div>
          {/* Form Preview */}
          {!showForm && !isEditing ? (
            <KycFormPreview
              setStep={setStep}
              setIsEditing={setIsEditing}
              hasVerificationType={hasVerificationType}
              formData={formData}
              setShowForm={setShowForm}
            />
          ) : (
            <VerificationBuyerForm
              isEditing={isEditing}
              setIsEditing={setIsEditing}
              formData={formData}
              setShowForm={setShowForm}
              step={step}
              setStep={setStep}
              hasVerificationType={hasVerificationType}
            />
          )}
        </div>
      </CardContent>
    </Card>
  )
}

export default VerificationBuyer
