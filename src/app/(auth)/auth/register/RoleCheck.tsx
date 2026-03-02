'use client'

import { Button } from '@/components/ui/button'
import React from 'react'
import RoleSelectCard from './components/RoleSelectCard'

// Define the CheckboxState type
interface CheckboxState {
  checked: boolean
  type: 'buyer' | 'seller' | '' // Either 'client' or 'freelancer'
}

// Define the RoleCheck component's props type
interface RoleCheckProps {
  handleSubmit: () => void
  checkedBox: CheckboxState
  handleCheckboxClick: (type: 'buyer' | 'seller') => void
}

const RoleCheck: React.FC<RoleCheckProps> = ({ handleCheckboxClick, checkedBox, handleSubmit }) => {
  return (
    <div className="h-full w-full overflow-auto text-white">
      <div className="flex h-full w-full items-center justify-center rounded-lg bg-white">
        <div className="relative p-5 sm:p-10">
          {/* Home button positioned absolutely in the top left */}

          <h1 className="mx-auto mb-0 max-w-[180px] text-center text-xl font-semibold text-black sm:mb-20 sm:max-w-full md:mb-8 md:text-2xl lg:mb-10">
            Join as Client or Freelancer
          </h1>

          <div className="mt-5 grid gap-4 sm:grid-cols-12 md:mt-8 md:gap-8 lg:mt-10 lg:gap-10">
            <div className="col-span-6 cursor-pointer select-none" onClick={() => handleCheckboxClick('buyer')}>
              <RoleSelectCard
                bgClass="-left-5 -top-5"
                className="h-full w-full"
                title="I am a Client, Hiring for a Project"
                icon="/images/client-icon.svg"
                bgIcon="/images/client-bg.svg"
                checked={checkedBox.type === 'buyer' && checkedBox.checked}
              />
            </div>
            <div className="col-span-6 cursor-pointer select-none" onClick={() => handleCheckboxClick('seller')}>
              <RoleSelectCard
                bgClass="-left-5 -top-20"
                className="h-full w-full"
                title="I am a Freelancer, Looking for a Project"
                icon="/images/freelance-logo.svg"
                bgIcon="/images/freelance-bg.svg"
                checked={checkedBox.type === 'seller' && checkedBox.checked}
              />
            </div>
          </div>

          <div className="mt-4 mb-0 flex items-center justify-center md:my-8 lg:my-10">
            <Button
              type="button"
              disabled={!checkedBox.checked || checkedBox.type === '' ? true : false}
              className="bg-primary m-1 w-full rounded-md p-5 text-white sm:w-[346px]"
              onClick={handleSubmit}
            >
              Create Account
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default RoleCheck
