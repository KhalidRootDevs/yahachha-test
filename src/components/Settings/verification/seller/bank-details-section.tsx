'use client'

import { Button } from '@/components/ui/button'
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { ScrollArea } from '@/components/ui/scroll-area'
import { cn } from '@/lib/utils'
import { CompleteVerificationFormValues } from '@/schemas/validation-schemas'
import { Check, ChevronDown, X } from 'lucide-react'
import { useState } from 'react'
import { useFormContext } from 'react-hook-form'
import { bankOptions } from '../bank-data'
import { InputField } from '../form-fields/input-field'

export function BankDetailsSection() {
  const {
    register,
    setValue,
    watch,
    formState: { errors }
  } = useFormContext<CompleteVerificationFormValues>()

  const bankName = bankOptions.find(option => option.value === watch('bankName'))?.name || watch('bankName')
  const branchName = watch('branchName')
  const [open, setOpen] = useState(false)

  const handleBankSelect = (value: string) => {
    setValue('bankName', value, { shouldValidate: true })
    setOpen(false)
  }

  const clearBank = (e: React.MouseEvent) => {
    e.stopPropagation()
    setValue('bankName', '', { shouldValidate: true })
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold">Bank Details</h2>
        <p className="mt-1 text-sm font-medium text-blue-600">Secure & Confidential: Your bank details are safe with us.</p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {/* Bank Name Select */}
        <div className="space-y-2" data-error={!!errors.bankName}>
          <label className="text-sm leading-none font-medium">
            Bank Name <span className="text-destructive">*</span>
          </label>
          <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
              <button
                role="combobox"
                aria-expanded={open}
                className="mt-1 flex w-full items-center justify-between rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-black shadow-sm transition"
              >
                <span className="truncate">{bankName || 'Select a bank'}</span>

                <div className="flex items-center gap-1">
                  {bankName && (
                    <Button
                      variant="ghost"
                      size="icon"
                      className="hover:bg-primary h-5 w-5 rounded-full hover:text-white"
                      onClick={clearBank}
                    >
                      <X className="h-3 w-3" />
                    </Button>
                  )}
                  <ChevronDown className="h-4 w-4 text-gray-500" />
                </div>
              </button>
            </PopoverTrigger>
            <PopoverContent className="w-(--radix-popover-trigger-width) p-0">
              <Command>
                <CommandInput placeholder="Search banks..." />
                <CommandList>
                  <CommandEmpty>No bank found.</CommandEmpty>
                  <CommandGroup>
                    <ScrollArea className="h-[200px]">
                      {bankOptions.map(bank => (
                        <CommandItem
                          key={bank.name}
                          value={bank.name}
                          onSelect={() => handleBankSelect(bank.name)}
                          className="cursor-pointer"
                        >
                          <Check className={cn('mr-2 h-4 w-4', bankName === bank.name ? 'opacity-100' : 'opacity-0')} />
                          {bank.name}
                        </CommandItem>
                      ))}
                    </ScrollArea>
                  </CommandGroup>
                </CommandList>
              </Command>
            </PopoverContent>
          </Popover>
          {errors.bankName && <p className="text-destructive text-sm font-medium">{errors.bankName.message?.toString()}</p>}
        </div>

        {/* Branch Name */}
        <InputField
          label="Branch Name"
          placeholder="Enter Branch Name"
          {...register('branchName')}
          error={errors.branchName?.message}
          required
        />

        {/* Account Holder Name */}
        <InputField
          label="Account Holder Name"
          placeholder="Enter Account Holder Name"
          {...register('accountHolderName')}
          error={errors.accountHolderName?.message}
          required
        />

        {/* Account Number */}
        <InputField
          label="Account Number"
          placeholder="Enter Account Number"
          {...register('accountNumber')}
          error={errors.accountNumber?.message}
          required
        />
      </div>
    </div>
  )
}
