import { Button } from '@/components/ui/button'
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { ScrollArea } from '@/components/ui/scroll-area'
import { cn } from '@/lib/utils'
import { BuyerVerificationFormValues } from '@/schemas/buyer-verification-schema'
import { Check, ChevronDown, X } from 'lucide-react'
import { useState } from 'react'
import { useFormContext } from 'react-hook-form'
import { bankOptions } from '../bank-data'
import { InputField } from '../form-fields/input-field'

const BuyerBankDetails = () => {
  const {
    register,
    formState: { errors },
    watch,
    setValue
  } = useFormContext<BuyerVerificationFormValues>()

  const bankName = bankOptions.find(option => option.value === watch('bankName'))?.name || watch('bankName')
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
    <div className="rounded-md border border-black/10 p-5">
      {/* header section */}
      <div className="space-y-1">
        <h5 className="text-[15px] font-semibold text-black">Bank Details</h5>
        <p className="text-[15px] font-medium text-[#023D54]">
          <span className="font-semibold">Secure & Confidential:</span> Your bank details are safe with us.
        </p>
      </div>

      <div className="mt-5">
        <div className="mt-3 space-y-4">
          <div className="grid w-full grid-cols-1 items-start gap-5 md:grid-cols-2">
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
                    className={`mt-1 flex w-full items-center justify-between rounded-md border bg-white px-3 py-2 text-sm text-black shadow-sm transition ${errors.bankName ? 'border-red-500' : 'border-gray-300'}`}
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
            <InputField
              className="w-full"
              type="text"
              required
              {...register('branchName')}
              label="Branch Name"
              placeholder="Enter Branch Name"
              error={errors.branchName?.message}
            />
          </div>

          <div className="grid w-full grid-cols-1 items-start gap-5 md:grid-cols-2">
            <InputField
              className="w-full"
              type="text"
              required
              {...register('accountHolderName')}
              label="Account Holder Name"
              placeholder="Enter Account Holder Name"
              error={errors.accountHolderName?.message}
            />
            <InputField
              className="w-full"
              type="number"
              required
              {...register('accountNumber')}
              label="Account Number"
              placeholder="Enter Account Number"
              error={errors.accountNumber?.message}
            />
          </div>
        </div>
      </div>
    </div>
  )
}

export default BuyerBankDetails
