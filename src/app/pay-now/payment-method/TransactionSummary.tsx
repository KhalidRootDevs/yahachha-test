import type { TransactionDetails } from '../type/payment'

interface TransactionSummaryProps {
  paymentInformation: TransactionDetails
}

export default function TransactionSummary({ paymentInformation }: TransactionSummaryProps) {
  return (
    <div className="w-full">
      <h2 className="mb-2 text-xl font-semibold sm:text-2xl">Transaction Summary</h2>

      <div className="space-y-4">
        <div>
          <p className="font-bold text-gray-900">{paymentInformation?.projectTitle}</p>
          <p className="text-gray-700">
            {paymentInformation.contentType === 'milestone' && 'Milestone: '}
            {paymentInformation.title}
          </p>
          <div className="my-3 border-b border-dashed border-gray-300"></div>
        </div>

        <div className="flex justify-between">
          <p className="text-gray-600">Payment Date</p>
          <p className="font-medium">{paymentInformation.date}</p>
        </div>

        <div className="flex justify-between">
          <p className="text-gray-600">Payment Time</p>
          <p className="font-medium">{paymentInformation.time}</p>
        </div>

        <div className="my-3 border-b border-dashed border-gray-300"></div>

        {paymentInformation?.milestones?.map((milestone, index) => (
          <div key={index} className="flex justify-between">
            <p className="text-gray-600">{milestone.label}</p>
            <p className="font-medium">
              {paymentInformation.currency} {milestone.amount.toFixed(2)}
            </p>
          </div>
        ))}

        {paymentInformation?.amount && (
          <div className="flex justify-between">
            <p className="text-gray-600">Amount</p>
            <p className="font-medium">
              {paymentInformation.currency} {paymentInformation.amount.toFixed(2)}
            </p>
          </div>
        )}

        <div className="my-3 border-b border-gray-300"></div>

        {paymentInformation?.serviceCharge && paymentInformation.serviceCharge.amount > 0 && (
          <>
            <div className="flex justify-between">
              <p className="text-gray-600">{paymentInformation.serviceCharge.label}</p>
              <p className="font-medium">
                {paymentInformation.currency} {paymentInformation.serviceCharge.amount.toFixed(2)}
              </p>
            </div>
            <div className="my-3 border-b border-gray-300"></div>
          </>
        )}

        <div className="flex justify-between">
          <p className="font-semibold">Total Amount</p>
          <p className="font-bold">
            {paymentInformation.currency}{' '}
            {paymentInformation.selectedPayment === 'cash_payment'
              ? (paymentInformation?.serviceCharge?.amount || 0).toFixed(2)
              : paymentInformation.subtotal.toFixed(2)}
          </p>
        </div>
      </div>
    </div>
  )
}
