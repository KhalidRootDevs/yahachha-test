'use client'

import { Button } from '@/components/ui/button'
import { Calendar, X } from 'lucide-react'

interface RegistrationModalProps {
  isOpen: boolean
  onClose: () => void
}

const RegistrationComingSoonModal = ({ isOpen, onClose }: RegistrationModalProps) => {
  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="relative w-full max-w-md rounded-2xl bg-white p-8 shadow-xl">
        {/* Close button */}
        <button onClick={onClose} className="absolute top-6 right-6 text-gray-400 transition-colors hover:text-gray-600">
          <X size={24} />
        </button>

        {/* Calendar icon */}
        <div className="mb-6 flex justify-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-green-100">
            <Calendar className="h-8 w-8 text-green-600" />
          </div>
        </div>

        {/* Title */}
        <h2 className="mb-3 text-center text-2xl font-semibold text-gray-900">Registration Opens Soon</h2>

        {/* Subtitle */}
        <p className="mb-8 text-center text-gray-600">Something amazing is coming your way</p>

        {/* Date box */}
        <div className="mb-6 rounded-xl border border-green-200 bg-green-50 p-6 text-center">
          <div className="mb-1 text-xl font-semibold text-green-700">September 1st, 2025</div>
          <div className="text-sm text-green-600">Mark your calendar</div>
        </div>

        {/* Description */}
        <p className="mb-8 text-center leading-relaxed text-gray-600">
          We're putting the finishing touches on an incredible experience. Be among the first to join when registration opens.
        </p>

        {/* Action button */}
        <Button onClick={onClose} className="w-full rounded-xl bg-green-600 py-3 font-medium text-white hover:bg-green-700">
          Got it, thanks!
        </Button>
      </div>
    </div>
  )
}

export default RegistrationComingSoonModal
