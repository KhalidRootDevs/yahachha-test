import CustomModal from '@/components/custom/CustomModal'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { buyerRoutes } from '@/routes/routes'
import { useAddReviewMutation } from '@/store/features/review/reviewApi'
import { useRouter } from 'next/navigation'
import React, { useState } from 'react'
import toast from 'react-hot-toast'

export default function ReviewSubmit({
  open,
  setOpen,
  toId,
  projectId,
  contractId
}: {
  open: boolean
  setOpen: React.Dispatch<React.SetStateAction<boolean>>
  toId: string
  projectId: string
  contractId: string
}) {
  const [text, setText] = useState('')
  const maxChars = 600
  const charsLeft = maxChars - text.length
  const [rating, setRating] = useState(0)
  const [hoveredRating, setHoveredRating] = useState(0)
  const { push } = useRouter()
  const [addReview, { isLoading }] = useAddReviewMutation()

  const ratingLabels = {
    1: 'Poor',
    2: 'Fair',
    3: 'Good',
    4: 'Very Good',
    5: 'Excellent'
  }

  const handleSubmit = async () => {
    if (rating === 0) {
      toast.error('Please select a rating')
      return
    }

    if (text.trim().length < 10) {
      toast.error('Please write at least 10 characters for your review')
      return
    }

    const sendData = {
      rating,
      comment: text.trim(),
      toId: toId,
      projectId: projectId,
      contractId: contractId
    }

    await addReview(sendData)
      .unwrap()
      .then(res => {
        if (res?.id) {
          setText('')
          setRating(0)
          setHoveredRating(0)
          toast.success('Review submitted successfully!')
          push(buyerRoutes.jobPost('t=all-contract&ac=complete'))
          setOpen(false)
        } else {
          toast.error('Something went wrong! Please try again.')
        }
      })
      .catch(err => {
        console.error(err)
        toast.error(err?.data?.message || 'Something went wrong! Please try again.')
      })
  }

  return (
    <CustomModal open={open} setOpen={setOpen} className="mx-auto max-w-lg rounded-xl bg-white p-0 shadow-2xl sm:p-5">
      <div className="p-6">
        {/* Header */}
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-linear-to-r from-yellow-400 to-orange-500">
            <svg className="h-8 w-8 text-white" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-gray-800">Share Your Experience</h2>
          <p className="text-sm text-gray-500">Help others by sharing your honest feedback</p>
        </div>

        {/* Rating Section */}
        <div className="mb-6">
          <label className="mb-3 block text-sm font-semibold text-gray-700">How would you rate this experience?</label>

          <div className="rounded-lg border-2 border-gray-100 bg-gray-50 p-4">
            <div className="flex justify-center space-x-2">
              {[1, 2, 3, 4, 5].map(star => (
                <button
                  key={star}
                  onClick={() => setRating(star)}
                  onMouseEnter={() => setHoveredRating(star)}
                  onMouseLeave={() => setHoveredRating(0)}
                  className="transform rounded-full p-1 transition-all duration-200 hover:scale-110 focus:ring-2 focus:ring-yellow-400 focus:ring-offset-2 focus:outline-none"
                >
                  <svg
                    width="32"
                    height="32"
                    viewBox="0 0 24 24"
                    fill={(hoveredRating || rating) >= star ? 'currentColor' : 'none'}
                    stroke="currentColor"
                    strokeWidth="1.5"
                    className={`transition-colors duration-200 ${
                      (hoveredRating || rating) >= star ? 'text-yellow-400' : 'text-gray-300 hover:text-yellow-200'
                    }`}
                  >
                    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                  </svg>
                </button>
              ))}
            </div>

            {/* Rating Label */}
            <div className="mt-3 text-center">
              {(hoveredRating || rating) > 0 && (
                <div className="flex items-center justify-center space-x-2">
                  <span className="text-lg font-semibold text-gray-700">
                    {ratingLabels[(hoveredRating || rating) as keyof typeof ratingLabels]}
                  </span>
                  <span className="text-sm text-gray-500">
                    ({hoveredRating || rating} star{(hoveredRating || rating) !== 1 ? 's' : ''})
                  </span>
                </div>
              )}
              {rating === 0 && hoveredRating === 0 && <span className="text-sm text-gray-400">Click to rate</span>}
            </div>
          </div>
        </div>

        {/* Review Text Section */}
        <div className="mb-6">
          <label className="mb-2 block text-sm font-semibold text-gray-700">Write your review</label>
          <Textarea
            placeholder="Share your experience, what went well, and any suggestions for improvement..."
            value={text}
            onChange={e => setText(e.target.value)}
            maxLength={maxChars}
            className="min-h-[120px] resize-none border-2 border-gray-200 focus:border-teal-500 focus:ring-teal-500"
          />
          <div className="mt-2 flex justify-between text-xs">
            <span className={`${text.length < 10 ? 'text-red-400' : 'text-gray-400'}`}>
              {text.length < 10 ? `${10 - text.length} more characters needed` : 'Minimum length met ✓'}
            </span>
            <span className={`${charsLeft < 50 ? 'text-orange-500' : 'text-gray-400'}`}>{charsLeft} characters left</span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="space-y-3">
          <Button
            onClick={handleSubmit}
            disabled={isLoading || rating === 0 || text.trim().length < 10}
            className="w-full bg-linear-to-r from-teal-600 to-teal-700 py-3 text-white hover:from-teal-700 hover:to-teal-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isLoading ? (
              <div className="flex items-center space-x-2">
                <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  />
                </svg>
                <span>Submitting...</span>
              </div>
            ) : (
              'Submit Review'
            )}
          </Button>

          <Button
            onClick={() => setOpen(false)}
            variant="outline"
            className="w-full border-2 border-gray-200 py-3 text-gray-600 hover:bg-gray-50"
          >
            Maybe Later
          </Button>
        </div>
      </div>
    </CustomModal>
  )
}
