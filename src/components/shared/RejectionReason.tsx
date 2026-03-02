import { ProjectDeniedReasonTypes } from '@/types'
import { XCircleIcon } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card'

export default function RejectionReason({
  denied_reason,
  denied_reason_type,
  showType
}: {
  denied_reason: string
  denied_reason_type: ProjectDeniedReasonTypes
  showType: 'user' | 'admin'
}) {
  return (
    <Card className="border-red-500 bg-red-50 shadow-sm">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-red-700">
          <XCircleIcon className="h-5 w-5 text-red-600" /> {/* Slightly darker red for icon */}
          Project Rejected Information
        </CardTitle>
        {showType === 'user' && <p className="mt-1 text-sm text-red-600">We're sorry, but this project couldn't be approved.</p>}
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 gap-3 text-red-800">
          {' '}
          {/* Gap increased, text color adjusted */}
          {/* Displaying Reason Type */}
          <div>
            <p className="font-semibold text-red-900">Reason:</p> {/* Changed to <p> and made stronger */}
            <p className="mt-1">{deniedReasonTypeMap[denied_reason_type] || 'Unknown Reason'}</p>
          </div>
          {/* Displaying Details, only if available */}
          {denied_reason && (
            <div>
              <p className="font-semibold text-red-900">Details:</p>
              <p className="mt-1 text-sm leading-relaxed">{denied_reason}</p> {/* Smaller text, relaxed line height */}
            </div>
          )}
          {showType === 'user' && (
            <div className="mt-2 text-sm text-red-700 italic">
              <p>Please review the details above and revise your project accordingly.</p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

const deniedReasonTypeMap: Record<string, string> = {
  inappropriate_content: 'Inappropriate Content',
  incomplete_information: 'Incomplete Information',
  policy_violation: 'Policy Violation',
  spam_duplicate: 'Spam/Duplicate',
  other: 'Other Reason'
}
