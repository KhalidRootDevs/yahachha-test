import { useAppSelector } from '@/hooks/use-store'
import { useState } from 'react'

import { Card, CardContent } from '@/components/ui/card'
import VerificationSellerForm from '../verification-seller-form'
import KycFormPreview from './kyc-form-preview'

export default function VerificationSeller({ formData }: any) {
  const [showForm, setShowForm] = useState(formData ? false : true)
  const [isEditing, setIsEditing] = useState(false)
  const [currentStep, setCurrentStep] = useState(1)
  const { user } = useAppSelector(state => state.auth)
  const hasVerificationType = user?.user?.seller?.type

  return (
    <Card className="py-2 md:py-4 lg:py-6">
      <CardContent className="space-y-2 rounded-lg bg-white p-2 sm:p-5">
        <div>
          {/* Form Preview */}
          {!showForm && !isEditing ? (
            <KycFormPreview
              hasVerificationType={hasVerificationType}
              setIsEditing={setIsEditing}
              formData={formData}
              setShowForm={setShowForm}
              setStep={setCurrentStep}
            />
          ) : (
            <VerificationSellerForm
              setIsEditing={setIsEditing}
              formData={formData}
              isEditing={isEditing}
              setShowForm={setShowForm}
              currentStep={currentStep}
              setCurrentStep={setCurrentStep}
              hasVerificationType={hasVerificationType}
            />
          )}
        </div>
      </CardContent>
    </Card>
  )
}
