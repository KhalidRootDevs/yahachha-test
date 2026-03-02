'use client'

import type React from 'react'

import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { cn } from '@/lib/utils'
import { format } from 'date-fns'
import 'flatpickr/dist/themes/airbnb.css'
import { CalendarIcon } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Controller, useFormContext } from 'react-hook-form'
import ReactSelect from 'react-select'
import { Calendar } from '../ui/calendar'
import { Popover, PopoverContent, PopoverTrigger } from '../ui/popover'
import { Switch } from '../ui/switch'
import DropzoneSingle from './img-dropzone-single'
import SunEditor from './sun-editor'

const INPUT_TYPES = {
  TEXT: 'text',
  EMAIL: 'email',
  PASSWORD: 'password',
  NUMBER: 'number',
  SELECT: 'select',
  TEXTAREA: 'textarea',
  RICH_TEXT: 'rich-text',
  REACT_SELECT: 'react-select',
  REACT_SELECT_MULTI: 'react-select-multi',
  IMAGE: 'image',
  CHECKBOX: 'checkbox',
  DATETIME: 'datetime',
  DATERANGE: 'daterange',
  FILE: 'file',
  TAGS: 'tags',
  SWITCH: 'switch'
} as const

type InputType = (typeof INPUT_TYPES)[keyof typeof INPUT_TYPES]

type Props = {
  name: string
  label?: string
  textAreaRows?: number
  placeholder?: string
  value?: any
  options?: { value: string; label: string }[]
  className?: string
  readOnly?: boolean
  type: InputType
  dateFormat?: string
  mode?: 'single'
  accept?: string
  calendarClass?: string
  iconClass?: string
  inputClass?: string
  customDesign?: React.ReactNode
  icon?: React.ReactNode
  defaultInputValue?: any
  helperText?: string
  showErrorMessage?: boolean
  required?: boolean
  errorMessage?: string
  dateRange?: boolean
  disabled?: boolean
  disabledDate?: any
  error?: string
  onChange?: (value: any) => void
  SingleImageUploadFunction?: any
  maxSelectionLimit?: number
  disabledSelect?: boolean
  styles?: any
  localErrorDuration?: number
  errorClass?: string
  min?: number
  transform?: (input: string) => string
  minLength?: number
  maxLength?: number
}

export default function InputField(props: Props) {
  const {
    name,
    disabledDate,
    type,
    label,
    placeholder,
    options,
    className,
    readOnly,
    icon,
    iconClass,
    textAreaRows,
    calendarClass,
    inputClass,
    mode = 'single',
    accept = 'image/*',
    customDesign,
    defaultInputValue,
    helperText,
    showErrorMessage = true,
    required = false,
    dateFormat = 'PP',
    dateRange = false,
    errorMessage,
    value,
    disabled,
    onChange,
    error,
    SingleImageUploadFunction,
    maxSelectionLimit = 100,
    disabledSelect,
    styles,
    localErrorDuration = 300,
    errorClass,
    min,
    transform,
    minLength,
    maxLength
  } = props

  const {
    control,
    formState: { errors, isSubmitting },
    trigger,
    watch
  } = useFormContext()

  // Watch the field value to trigger validation when it changes
  const fieldValue = watch(name)
  const [localError, setLocalError] = useState<string | undefined>(undefined)
  // Check if there's an error for this field
  const hasError = !!errors[name] || !!localError

  // Get the error message from either the direct prop, local state, or from the form errors
  const errorMsg = errorMessage || localError || (hasError && errors[name]?.message ? String(errors[name]?.message) : undefined)

  // Validate the field when its value changes
  useEffect(() => {
    // Only validate if there's already an error (to avoid validating on initial render)
    if (errors[name] || localError) {
      // Use a timeout to avoid too many validations while typing
      const timeoutId = setTimeout(() => {
        trigger(name).then(isValid => {
          if (isValid) {
            setLocalError(undefined)
          }
        })
      }, localErrorDuration)

      return () => clearTimeout(timeoutId)
    }
  }, [fieldValue, name, trigger, errors, localError])

  return (
    <div className={cn('flex flex-col gap-3', className)}>
      {label && (
        <Label htmlFor={name} className="flex items-center gap-1">
          {label}
          {required && <span className="text-destructive">*</span>}
        </Label>
      )}

      <Controller
        control={control}
        name={name}
        render={({ field }) => {
          return type === INPUT_TYPES.CHECKBOX ? (
            <div className="flex gap-10">
              {options?.map(({ label, value }) => (
                <div className="flex items-center gap-3" key={value}>
                  <Checkbox
                    className={cn('h-5 w-5', hasError && 'border-destructive')}
                    checked={field.value?.includes(value)}
                    onCheckedChange={checked => {
                      return checked
                        ? field.onChange([...field?.value, value])
                        : field.onChange(field.value?.filter((fieldValue: string) => fieldValue !== value))
                    }}
                    id={label}
                    value={value}
                    disabled={isSubmitting}
                  />

                  <label htmlFor={label} className="cursor-pointer text-sm">
                    {label}
                  </label>
                </div>
              ))}
            </div>
          ) : type === INPUT_TYPES.DATETIME ? (
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant={'outline'}
                  type="button"
                  className={cn(
                    'w-full justify-start px-3 text-left font-normal has-[>svg]:px-3',
                    !field.value && 'text-muted-foreground',
                    className
                  )}
                  disabled={disabled}
                >
                  <CalendarIcon className="h-4 w-4" />
                  {field.value ? format(field.value, dateFormat) : <span className="">{placeholder || 'Pick a date'}</span>}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={field.value}
                  onSelect={newDate => {
                    field.onChange(newDate)
                    if (onChange) {
                      onChange(newDate)
                    }
                  }}
                  initialFocus
                  disabled={disabledDate}
                  defaultMonth={field.value ? new Date(field.value) : new Date()}
                  key={field.value ? field.value.toString() : 'no-date'}
                  fromYear={1900}
                  toYear={2100}
                  fixedWeeks
                  classNames={{
                    day_selected: 'bg-teal-500 text-primary-foreground hover:bg-teal-500 hover:text-primary-foreground',
                    day_today: field.value ? 'bg-gray-100 text-gray-900' : 'bg-teal-100 text-teal-900',
                    day_range_middle: 'bg-teal-100 text-teal-900',
                    day_range_end: 'bg-teal-500 text-primary-foreground',
                    day_range_start: 'bg-teal-500 text-primary-foreground'
                  }}
                />
              </PopoverContent>
            </Popover>
          ) : type === INPUT_TYPES.TEXTAREA ? (
            <>
              <Textarea
                disabled={isSubmitting}
                {...field}
                id={name}
                placeholder={placeholder}
                rows={textAreaRows || 3}
                className={cn(hasError && 'border-destructive focus-visible:ring-destructive')}
                onBlur={e => {
                  field.onBlur()
                  // Validate on blur
                  trigger(name)
                }}
                minLength={minLength}
                maxLength={maxLength}
              />
              {minLength && maxLength && (
                <div className="text-muted-foreground text-sm">
                  {field.value.length || 0} / {maxLength} characters
                </div>
              )}
            </>
          ) : type === INPUT_TYPES.RICH_TEXT ? (
            <SunEditor name={name} />
          ) : type.includes('react-select') ? (
            <ReactSelect
              className={cn(className, hasError && 'border-destructive')}
              {...field}
              defaultValue={defaultInputValue}
              options={options}
              id={name}
              isMulti={type === INPUT_TYPES.REACT_SELECT_MULTI}
              isDisabled={isSubmitting}
              styles={{
                ...styles,
                control: (base: any) => ({
                  ...base,
                  ...(styles?.control ? styles.control(base) : {}),
                  ...(hasError
                    ? {
                        borderColor: 'var(--destructive)',
                        '&:hover': {
                          borderColor: 'var(--destructive)'
                        }
                      }
                    : {}),
                  borderRadius: 'calc(var(--radius) - 2px)'
                })
              }}
              // styles={
              //   hasError
              //     ? {
              //         control: base => ({
              //           ...base,
              //           borderColor: 'var(--destructive)',
              //           '&:hover': {
              //             borderColor: 'var(--destructive)'
              //           }
              //         })
              //       }
              //     : undefined
              // }
              onChange={val => {
                // Allow removal always, restrict adding only if under limit
                if (!val || val.length <= maxSelectionLimit) {
                  setLocalError(undefined)
                  field.onChange(val)
                } else {
                  setLocalError(`You can select up to ${maxSelectionLimit} options.`)
                }

                // Trigger validation after selection
                setTimeout(() => trigger(name), 1000)
              }}
              onBlur={() => {
                field.onBlur()
                // Validate on blur
                trigger(name)
              }}
            />
          ) : type === INPUT_TYPES.FILE ? (
            <>
              <div className={cn('relative h-full w-full cursor-pointer', inputClass)}>
                <input
                  type="file"
                  name={name}
                  className={cn('absolute top-0 left-0 z-20 h-full w-full cursor-pointer opacity-0')}
                  placeholder={placeholder}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                    const file = e.target.files?.[0] || null // Handle no file case
                    field.onChange(file) // Set value in react-hook-form
                    if (SingleImageUploadFunction) {
                      SingleImageUploadFunction(file) // Call external upload function if provided
                    }
                  }}
                  accept={accept}
                />
                {customDesign ? (
                  customDesign
                ) : (
                  <div className="flex h-full w-full items-center justify-between space-x-2 rounded-md border border-gray-300 bg-white px-3 text-[#18181b7e]">
                    {field.value ? field.value.name : 'Upload File'}
                    <svg width={45} height={44} viewBox="0 0 45 44" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path
                        opacity="0.5"
                        d="M34.1133 24.5V27.8333C34.1133 28.2754 33.9377 28.6993 33.6251 29.0118C33.3126 29.3244 32.8886 29.5 32.4466 29.5H20.7799C20.3379 29.5 19.914 29.3244 19.6014 29.0118C19.2889 28.6993 19.1133 28.2754 19.1133 27.8333V24.5M30.7799 18.6667L26.6133 14.5M26.6133 14.5L22.4466 18.6667M26.6133 14.5V24.5"
                        stroke="#18181B"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </div>
                )}
              </div>
            </>
          ) : type.includes('react-select') ? (
            <ReactSelect
              className={cn(className, hasError && 'border-destructive')}
              {...field}
              defaultValue={defaultInputValue}
              options={options}
              id={name}
              isMulti={type === INPUT_TYPES.REACT_SELECT_MULTI}
              isDisabled={isSubmitting}
              styles={{
                ...styles,
                control: (base: any) => ({
                  ...base,
                  ...(styles?.control ? styles.control(base) : {}),
                  ...(hasError
                    ? {
                        borderColor: 'var(--destructive)',
                        '&:hover': {
                          borderColor: 'var(--destructive)'
                        }
                      }
                    : {}),
                  borderRadius: 'calc(var(--radius) - 2px)'
                })
              }}
              onChange={val => {
                field.onChange(val)
                // Trigger validation after selection
                setTimeout(() => trigger(name), 0)
              }}
              onBlur={() => {
                field.onBlur()
                // Validate on blur
                trigger(name)
              }}
            />
          ) : type === INPUT_TYPES.IMAGE ? (
            <DropzoneSingle name={name} />
          ) : type === INPUT_TYPES.SELECT && options ? (
            // <Select
            //   disabled={isSubmitting || disabledSelect}
            //   onValueChange={val => {
            //     field.onChange(val)
            //     // Trigger validation after selection
            //     setTimeout(() => trigger(name), 0)
            //   }}
            //   value={field.value || defaultInputValue}
            //   onOpenChange={() => {
            //     // Validate when dropdown closes
            //     setTimeout(() => trigger(name), 100)
            //   }}
            // >
            //   <SelectTrigger
            //     className={cn(className, hasError && 'border-destructive focus-visible:ring-destructive')}
            //     id={name}
            //     disabled={isSubmitting}
            //   >
            //     <SelectValue placeholder={placeholder || 'Select an Option'} />
            //   </SelectTrigger>

            //   <SelectContent>
            //     {options.map((option, i) => (
            //       <SelectItem key={i} value={option.value}>
            //         {option.label}
            //       </SelectItem>
            //     ))}
            //   </SelectContent>
            // </Select>
            <ReactSelect
              isDisabled={isSubmitting || disabledSelect}
              value={options.find(option => option.value === (field.value || defaultInputValue)) || null}
              onChange={selectedOption => {
                const value = selectedOption?.value ?? null
                field.onChange(value)

                // Trigger validation after selection (same as before)
                setTimeout(() => trigger(name), 0)
              }}
              onMenuClose={() => {
                // Validate when dropdown closes
                setTimeout(() => trigger(name), 100)
              }}
              options={options}
              placeholder={placeholder || 'Select an Option'}
              classNamePrefix="react-select"
              className={cn(className, hasError && 'react-select-error')}
            />
          ) : type === INPUT_TYPES.TAGS ? (
            <TagsInput field={field} placeholder={placeholder} />
          ) : type === INPUT_TYPES.SWITCH ? (
            <Switch checked={!!field.value} onCheckedChange={field.onChange} disabled={isSubmitting || readOnly} />
          ) : (
            <Input
              icon={icon}
              iconClass={iconClass}
              {...field}
              className={cn(
                readOnly ? 'bg-muted cursor-not-allowed' : 'bg-background',
                hasError && 'border-destructive focus-visible:ring-destructive',
                className,
                inputClass
              )}
              disabled={isSubmitting}
              type={type}
              id={name}
              min={min && min}
              placeholder={placeholder}
              readOnly={readOnly}
              onWheel={e => type === INPUT_TYPES.NUMBER && (e.target as HTMLInputElement)?.blur()}
              aria-invalid={hasError}
              aria-describedby={hasError ? `${name}-error` : undefined}
              onBlur={e => {
                field.onBlur()
                // Validate on blur
                trigger(name)
              }}
              onChange={e => {
                // field.onChange(e)
                let value = e.target.value

                // Normalize number values: remove leading zeros
                if (type === 'number' || name.includes('Amount')) {
                  // Strip leading zeros, but keep "0" if input is just "0"
                  value = value.replace(/^0+(?=\d)/, '')
                }

                if (transform) {
                  value = transform(value)
                }

                field.onChange(value) // Update React Hook Form field value
              }}
            />
          )
        }}
      />

      {helperText && !hasError && <p className="text-muted-foreground text-xs">{helperText}</p>}

      {showErrorMessage && errorMsg && (
        <p id={`${name}-error`} className={cn('text-destructive text-sm font-medium', errorClass)}>
          {errorMsg}
        </p>
      )}
    </div>
  )
}

const TagsInput = ({ field, placeholder }: any) => {
  const [inputValue, setInputValue] = useState('')
  const tags: { value: string; label: string }[] = field.value

  const addTag = () => {
    if (inputValue.trim() !== '') {
      field.onChange([...(tags || []), { value: String(Math.random() * 6), label: inputValue.trim() }])
      setInputValue('')
    }
  }

  const removeTag = (value: string) => {
    field.onChange((tags || []).filter(t => t.value !== value))
  }

  return (
    <div className="flex flex-wrap items-center gap-2 rounded-lg border-2 border-gray-200 bg-white px-3 py-2.5 shadow-sm transition-all duration-200 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-500/20 hover:border-gray-300">
      {(tags || []).map(tag => (
        <span
          key={tag.value}
          className="group flex items-center gap-1.5 rounded-full bg-linear-to-r from-blue-500 to-blue-600 px-3 py-1.5 text-sm font-medium text-white shadow-sm transition-all duration-200 hover:from-blue-600 hover:to-blue-700 hover:shadow-md"
        >
          <span className="select-none">{tag.label}</span>
          <button
            type="button"
            onClick={() => removeTag(tag.value)}
            className="ml-1 flex h-4 w-4 items-center justify-center rounded-full bg-white/20 text-white transition-all duration-200 hover:scale-110 hover:bg-white/30 focus:ring-1 focus:ring-white/50 focus:outline-none"
            aria-label={`Remove ${tag.label} tag`}
          >
            <svg className="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </span>
      ))}
      <input
        type="text"
        placeholder={placeholder || 'Add tags...'}
        className="min-w-0 flex-1 border-none bg-transparent text-sm font-medium text-gray-900 placeholder-gray-500 outline-none focus:ring-0"
        value={inputValue}
        onChange={e => setInputValue(e.target.value)}
        onKeyDown={e => {
          if (e.key === 'Enter' || e.key === ',') {
            e.preventDefault()
            addTag()
          }
        }}
      />
      {(tags || []).length === 0 && !inputValue && (
        <span className="text-xs text-gray-400 select-none">Press Enter or comma to add tags</span>
      )}
    </div>
  )
}
