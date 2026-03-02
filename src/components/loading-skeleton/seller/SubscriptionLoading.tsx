export default function SubscriptionLoading() {
  return (
    <div className="flex w-[315px] animate-pulse flex-col gap-5 rounded-lg border bg-gray-200 p-6 shadow-md">
      <div className="mb-4 flex items-center space-x-2">
        <div className="h-6 w-6 rounded-full bg-gray-300"></div>
        <div className="h-4 w-1/2 rounded bg-gray-300"></div>
      </div>

      <div className="mb-6 text-3xl font-bold">
        <div className="mb-1 h-4 w-1/6 rounded bg-gray-300"></div>
        <div className="mb-1 h-6 w-1/2 rounded bg-gray-300"></div>
      </div>

      <ul className="mb-6 space-y-2">
        <li className="flex items-center space-x-2 text-gray-600">
          <div className="mr-2 h-4 w-4 rounded bg-gray-300"></div>
          <div className="h-4 grow rounded bg-gray-300"></div>
        </li>
        <li className="flex items-center space-x-2 text-gray-600">
          <div className="mr-2 h-4 w-4 rounded bg-gray-300"></div>
          <div className="h-4 grow rounded bg-gray-300"></div>
        </li>
      </ul>

      <div className="h-8 rounded bg-gray-300"></div>
    </div>
  )
}
