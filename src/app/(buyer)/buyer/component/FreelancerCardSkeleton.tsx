export default function FreelancerCardSkeleton() {
  return (
    <div className={`rounded-lg border border-gray-200 bg-white p-4 shadow-sm`}>
      <div className="flex animate-pulse flex-col gap-2 md:flex-row md:gap-4">
        {/* Profile Image and Favorite Button */}
        <div className="relative flex shrink-0 items-center gap-4 md:block">
          <div className="relative size-14">
            <div className="h-12 w-12 rounded-full bg-gray-200 md:h-14 md:w-14" />
          </div>

          {/* mobile design */}
          <div className="flex flex-col justify-between gap-2 md:hidden">
            {/* Name and Title */}
            <div className="w-full">
              <div className="flex items-center justify-between gap-2">
                <div className="group flex items-center gap-2">
                  <div className="flex items-center gap-1">
                    <div className="h-5 w-28 rounded bg-gray-200" />
                    <div className="h-6 w-10 rounded-full bg-gray-200" />
                  </div>
                </div>
              </div>
              <div className="mt-1 h-4 w-40 rounded bg-gray-200" />
            </div>

            {/* Action Buttons */}
            <div className="flex gap-2 self-start">
              <div className="h-9 w-20 rounded bg-gray-200" />
              <div className="h-9 w-20 rounded bg-gray-200" />
            </div>
          </div>
        </div>

        {/* Profile Info */}
        <div className="flex flex-1 flex-col">
          <div className="hidden flex-col justify-between gap-2 md:flex md:flex-row">
            {/* Name and Title */}
            <div className="w-full">
              <div className="flex items-center justify-between gap-2">
                <div className="group flex items-center gap-2">
                  <div className="flex items-center gap-1">
                    <div className="h-5 w-40 rounded bg-gray-200" />
                    <div className="h-6 w-10 rounded-full bg-gray-200" />
                  </div>
                </div>
              </div>
              <div className="mt-1 h-4 w-56 rounded bg-gray-200" />
            </div>

            {/* Action Buttons */}
            <div className="flex gap-2 self-start sm:self-center">
              <div className="h-9 w-20 rounded bg-gray-200" />
              <div className="h-9 w-20 rounded bg-gray-200" />
            </div>
          </div>

          {/* Location, Rate, Experience */}
          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-gray-500">
            <div className="flex items-center gap-1">
              <div className="size-5 rounded bg-gray-200" />
              <div className="h-5 w-20 rounded bg-gray-200" />
            </div>
            <div className="flex items-center gap-2">
              <div className="size-5 rounded bg-gray-200" />
              <div className="h-5 w-10 rounded bg-gray-200" />
            </div>
            <div className="flex items-center gap-2">
              <div className="size-5 rounded bg-gray-200" />
              <div className="h-5 w-24 rounded bg-gray-200" />
            </div>
          </div>

          {/* Skills */}
          <div className="mt-3 flex flex-wrap gap-2">
            <div className="h-6 w-24 rounded-full bg-gray-200" />
            <div className="h-6 w-20 rounded-full bg-gray-200" />
            <div className="h-6 w-28 rounded-full bg-gray-200" />
            <div className="h-6 w-16 rounded-full bg-gray-200" />
          </div>

          {/* Bio */}
          <div className="mt-3 space-y-2">
            <div className="h-3 w-full rounded bg-gray-200" />
            <div className="h-3 w-3/4 rounded bg-gray-200" />
          </div>
        </div>
      </div>
    </div>
  )
}
