'use client'

import { cn } from '@/lib/utils'
import { Eye, EyeOff } from 'lucide-react'
import * as React from 'react'

interface InputProps extends React.ComponentProps<'input'> {
  icon?: React.ReactNode
  iconClass?: string
  wrapperClass?: string
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(({ className, wrapperClass, type, icon, iconClass, ...props }, ref) => {
  const [showPassword, setShowPassword] = React.useState(false)

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword)
  }

  const isPassword = type === 'password'
  const inputType = isPassword && showPassword ? 'text' : type

  return (
    <div className={cn('relative', wrapperClass)}>
      <div className={cn('absolute top-[9px] left-2', iconClass)}>{icon && icon}</div>
      <input
        type={inputType}
        className={cn(
          'border-input file:text-foreground focus-visible:ring-ring placeholder:text-muted-foreground flex h-9 w-full rounded-md border bg-transparent py-1 text-base transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-sm focus-visible:ring-1 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50 md:text-sm',
          icon ? 'ps-10' : 'ps-3',
          isPassword ? 'pr-10' : '',
          className
        )}
        ref={ref}
        {...props}
      />
      {isPassword && (
        <button
          type="button"
          onClick={togglePasswordVisibility}
          className="absolute top-1/2 right-3 -translate-y-1/2 text-gray-500 hover:text-gray-700 focus:outline-none"
          tabIndex={-1}
          aria-label={showPassword ? 'Hide password' : 'Show password'}
        >
          {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      )}
    </div>
  )
})

Input.displayName = 'Input'

export { Input }
