'use client'

import { getSubscriptionAccess } from '@/app/subscriptionAccess'
import InputField from '@/components/custom/input'
import Modal from '@/components/custom/modal'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Form } from '@/components/ui/form'
import { useGetCategoriesQuery } from '@/store/features/category/categoryApi'
import { useUpdateSellerCategoriesMutation } from '@/store/features/seller/sellerApi'
import { Grid, Layers } from 'lucide-react'
import { useEffect, useMemo } from 'react'
import { Controller, useForm } from 'react-hook-form'
import toast from 'react-hot-toast'

interface EditSkillModalProps {
  isOpen: boolean
  onClose: () => void
  currentSkills: {
    id: string
    name: string
    subCategories?: { id: string; name: string }[]
  }[]
}

type FormValues = {
  category: { value: string; label: string }[]
  subCategories: { value: string; label: string }[]
}

export default function EditSkillModal({ isOpen, onClose, currentSkills }: EditSkillModalProps) {
  const { data: categories = [], isLoading } = useGetCategoriesQuery({
    where: JSON.stringify({ parentCategory: null })
  })
  const [updateSeller] = useUpdateSellerCategoriesMutation()

  const parentOptions = useMemo(() => categories.map((c: any) => ({ value: c.id, label: c.name })), [categories])

  const form = useForm<FormValues>({
    defaultValues: {
      category: currentSkills?.map(c => ({ value: c.id, label: c.name })),
      subCategories: currentSkills?.flatMap(c => (c.subCategories || [])?.map(s => ({ value: s.id, label: s.name })))
    }
  })
  const { control, handleSubmit, watch, reset } = form

  useEffect(() => {
    if (isOpen) {
      reset({
        category: currentSkills.map(c => ({ value: c.id, label: c.name })),
        subCategories: currentSkills.flatMap(c => (c.subCategories || []).map(s => ({ value: s.id, label: s.name })))
      })
    }
  }, [isOpen, currentSkills, reset])

  const selectedParents = watch('category')
  const subOptions = useMemo(() => {
    const selectedIds = new Set(selectedParents?.map(p => p.value))
    const matched = categories?.filter((c: any) => selectedIds.has(c.id))
    return matched?.flatMap((c: any) =>
      (c.subCategories || [])?.map((s: any) => ({
        value: s.id,
        label: s.name
      }))
    )
  }, [selectedParents, categories])

  useEffect(() => {
    const currentSubs: { value: string; label: string }[] = watch('subCategories')
    const validSubIds = new Set(subOptions?.map((o: any) => o.value))
    const filtered = currentSubs?.filter(s => validSubIds.has(s.value))
    if (filtered?.length !== currentSubs?.length) {
      reset(
        {
          category: selectedParents,
          subCategories: filtered
        },
        { keepErrors: true, keepDirty: true, keepTouched: true }
      )
    }
  }, [subOptions, reset, selectedParents, watch])

  const onSubmit = async (data: FormValues) => {
    const allIds = [...data.category.map(c => c.value), ...data.subCategories.map(s => s.value)]
    if (allIds.length === 0) {
      return toast.error('Please select at least one skill')
    }
    try {
      await updateSeller({ categories: allIds }).unwrap()
      toast.success('Skills updated successfully')
    } catch {
      toast.error('Failed to update skills')
    }
    onClose()
  }

  const subscriptionCheck = getSubscriptionAccess()

  const customSelectStyles = {
    menu: (provided: any) => ({
      ...provided,
      zIndex: 9999 // High z-index for dropdown
    }),
    menuPortal: (provided: any) => ({
      ...provided,
      zIndex: 9999 // High z-index for portal
    })
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} header="Edit Skills">
      <div className="space-y-6 pt-4">
        <Form {...form}>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {/* Parent Category */}
            <div className="space-y-2">
              <label className="flex items-center gap-2 text-sm font-semibold text-gray-700">
                <Layers className="h-4 w-4 text-teal-500" />
                Category
              </label>
              <Controller
                name="category"
                control={control}
                rules={{ required: 'Select at least one category' }}
                render={({ field }) => (
                  <InputField
                    {...field}
                    type="react-select-multi"
                    placeholder="Select parent category"
                    options={parentOptions}
                    className="shadow-none"
                    maxSelectionLimit={subscriptionCheck?.usageLimits.serviceLimit}
                    styles={customSelectStyles}
                    localErrorDuration={2000}
                    // menuPosition="fixed"
                  />
                )}
              />
            </div>

            {/* Sub-Category */}
            <div className="space-y-2">
              <label className="flex items-center gap-2 text-sm font-semibold text-gray-700">
                <Grid className="h-4 w-4 text-indigo-500" />
                Sub-Categories
              </label>
              <Controller
                name="subCategories"
                rules={{ required: 'Select at least one sub category' }}
                control={control}
                render={({ field }) => (
                  <InputField
                    {...field}
                    type="react-select-multi"
                    placeholder="Select sub-category"
                    options={subOptions}
                    className="shadow-none"
                    styles={customSelectStyles}
                  />
                )}
              />
            </div>

            {/* Selected Skills Preview */}
            <div className="rounded-lg border bg-gray-50 p-4">
              <h3 className="mb-3 text-sm font-semibold text-gray-700">Selected Skills</h3>
              <div className="flex flex-wrap gap-2">
                {watch('category')?.map(c => (
                  <Badge key={c.value} variant="secondary" className="bg-teal-50 text-teal-700 transition duration-200 hover:text-white">
                    {c.label}
                  </Badge>
                ))}
                {watch('subCategories')?.map(s => (
                  <Badge
                    key={s.value}
                    variant="secondary"
                    className="bg-indigo-50 text-indigo-700 transition duration-200 hover:text-white"
                  >
                    {s.label}
                  </Badge>
                ))}
                {watch('subCategories')?.length === 0 && watch('category')?.length === 0 && (
                  <p className="text-sm text-gray-500 italic">No skills selected yet</p>
                )}
              </div>
            </div>

            {/* Actions */}
            <div className="flex justify-end gap-3">
              <Button type="button" variant="outline" onClick={onClose} className="border-gray-300 text-gray-700 hover:bg-gray-100">
                Cancel
              </Button>
              <Button type="submit" className="bg-teal-600 hover:bg-teal-700">
                Save Changes
              </Button>
            </div>
          </form>
        </Form>
      </div>
    </Modal>
  )
}
