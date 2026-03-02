import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { Skeleton } from '@/components/ui/skeleton'
import type { CompleteVerificationFormValues } from '@/schemas/validation-schemas'
import type { RootState } from '@/store'
import { useEffect, useMemo } from 'react'
import { useFormContext } from 'react-hook-form'
import { useSelector } from 'react-redux'
import { InputField } from '../form-fields/input-field'
import { SelectField } from '../form-fields/select-field'

interface AddressEntity {
  id: string
  name: string
  visible: boolean
  createdAt: string
}

interface Municipality extends AddressEntity {
  districtId: string
}

interface District extends AddressEntity {
  provinceId: string
  municipalities: Municipality[]
}

interface Province extends AddressEntity {
  districts: District[]
}

export const AddressSection = () => {
  const {
    register,
    setValue,
    watch,
    formState: { errors }
  } = useFormContext<CompleteVerificationFormValues>()

  const addressData = useSelector((state: RootState) => state.address) as Province[]

  const watchedValues = watch([
    'sameAsTemp',
    'tempProvinceId',
    'tempDistrictId',
    'tempMunicipalityId',
    'permProvinceId',
    'permDistrictId',
    'permMunicipalityId',
    'tempWardNo',
    'tempHouseNo',
    'tempNearbyLandmark'
  ])

  const [
    sameAsTemp,
    tempProvinceId,
    tempDistrictId,
    tempMunicipalityId,
    permProvinceId,
    permDistrictId,
    permMunicipalityId,
    tempWardNo,
    tempHouseNo,
    tempNearbyLandmark
  ] = watchedValues

  const provinceOptions = useMemo(
    () =>
      addressData
        .filter(province => province.visible)
        .map(province => ({
          value: province.id,
          label: province.name
        })),
    [addressData]
  )

  const getDistrictOptions = (provinceId: string) => {
    if (!provinceId) return []
    const province = addressData.find(p => p.id === provinceId)
    return (
      province?.districts
        .filter(district => district.visible)
        .map(district => ({
          value: district.id,
          label: district.name
        })) || []
    )
  }

  const getMunicipalityOptions = (districtId: string) => {
    if (!districtId) return []
    for (const province of addressData) {
      const district = province.districts.find(d => d.id === districtId)
      if (district) {
        return district.municipalities
          .filter(municipality => municipality.visible)
          .map(municipality => ({
            value: municipality.id,
            label: municipality.name
          }))
      }
    }
    return []
  }

  const tempDistrictOptions = useMemo(() => getDistrictOptions(tempProvinceId), [tempProvinceId, addressData])

  const tempMunicipalityOptions = useMemo(() => getMunicipalityOptions(tempDistrictId), [tempDistrictId, addressData])

  const permDistrictOptions = useMemo(() => getDistrictOptions(permProvinceId || ''), [permProvinceId, addressData])

  const permMunicipalityOptions = useMemo(() => getMunicipalityOptions(permDistrictId || ''), [permDistrictId, addressData])

  const handleProvinceChange = (type: 'temp' | 'perm', value: string) => {
    const fieldPrefix = type === 'temp' ? 'temp' : 'perm'
    setValue(`${fieldPrefix}ProvinceId`, value, { shouldValidate: true })
    setValue(`${fieldPrefix}DistrictId`, '', { shouldValidate: true })
    setValue(`${fieldPrefix}MunicipalityId`, '', { shouldValidate: true })
  }

  const handleDistrictChange = (type: 'temp' | 'perm', value: string) => {
    const fieldPrefix = type === 'temp' ? 'temp' : 'perm'
    setValue(`${fieldPrefix}DistrictId`, value, { shouldValidate: true })
    setValue(`${fieldPrefix}MunicipalityId`, '', { shouldValidate: true })
  }

  const handleSameAsTemp = (checked: boolean) => {
    setValue('sameAsTemp', checked)
    if (checked) {
      setValue('permProvinceId', tempProvinceId)
      setValue('permDistrictId', tempDistrictId)
      setValue('permMunicipalityId', tempMunicipalityId)
      setValue('permWardNo', tempWardNo)
      setValue('permHouseNo', tempHouseNo)
      setValue('permNearbyLandmark', tempNearbyLandmark)
    }
  }

  useEffect(() => {
    if (sameAsTemp) {
      setValue('permProvinceId', tempProvinceId)
      setValue('permDistrictId', tempDistrictId)
      setValue('permMunicipalityId', tempMunicipalityId)
      setValue('permWardNo', tempWardNo)
      setValue('permHouseNo', tempHouseNo)
      setValue('permNearbyLandmark', tempNearbyLandmark)
    }
  }, [sameAsTemp, tempProvinceId, tempDistrictId, tempMunicipalityId, tempWardNo, tempHouseNo, tempNearbyLandmark])
  if (!addressData?.length) {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-lg font-semibold">Address Details</h2>
          <p className="mt-1 text-sm font-medium text-blue-600">Loading address data...</p>
        </div>
        <div className="space-y-4">
          <h3 className="font-medium">Temporary Address</h3>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-10 w-full" />
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold">Address Details</h2>
        <p className="mt-1 text-sm font-medium text-blue-600">Important: Your full address is mandatory for verification purposes.</p>
      </div>

      <div className="space-y-4">
        <h3 className="font-medium">Temporary Address</h3>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <SelectField
            label="Province"
            placeholder="Select Province"
            options={provinceOptions}
            value={tempProvinceId}
            onValueChange={value => handleProvinceChange('temp', value)}
            error={errors.tempProvinceId?.message}
            required
          />
          <SelectField
            label="District"
            placeholder="Select District"
            options={tempDistrictOptions}
            value={tempDistrictId}
            onValueChange={value => handleDistrictChange('temp', value)}
            error={errors.tempDistrictId?.message}
            disabled={!tempProvinceId || !tempDistrictOptions.length}
            required
          />
          <SelectField
            label="Municipality/Rural Municipality"
            placeholder="Select Municipality"
            options={tempMunicipalityOptions}
            value={tempMunicipalityId}
            onValueChange={value => setValue('tempMunicipalityId', value, { shouldValidate: true })}
            error={errors.tempMunicipalityId?.message}
            disabled={!tempDistrictId || !tempMunicipalityOptions.length}
            required
          />
          <InputField
            label="Ward No."
            placeholder="Enter Ward No."
            {...register('tempWardNo')}
            error={errors.tempWardNo?.message}
            required
          />
          <InputField
            label="House No. (Optional)"
            placeholder="Enter House No."
            {...register('tempHouseNo')}
            error={errors.tempHouseNo?.message}
          />
          <InputField
            label="Nearby Landmark (Optional)"
            placeholder="Enter Nearby Landmark"
            {...register('tempNearbyLandmark')}
            error={errors.tempNearbyLandmark?.message}
          />
        </div>
      </div>

      <div className="flex items-center space-x-2">
        <Checkbox id="sameAsTemp" checked={sameAsTemp} onCheckedChange={handleSameAsTemp} />
        <Label htmlFor="sameAsTemp" className="text-sm">
          Same as Temporary Address
        </Label>
      </div>

      {!sameAsTemp && (
        <div className="space-y-4">
          <h3 className="font-medium">Permanent Address</h3>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <SelectField
              label="Province"
              placeholder="Select Province"
              options={provinceOptions}
              value={permProvinceId}
              onValueChange={value => handleProvinceChange('perm', value)}
              error={errors.permProvinceId?.message}
              required
            />
            <SelectField
              label="District"
              placeholder="Select District"
              options={permDistrictOptions}
              value={permDistrictId}
              onValueChange={value => handleDistrictChange('perm', value)}
              error={errors.permDistrictId?.message}
              disabled={!permProvinceId || !permDistrictOptions.length}
              required
            />
            <SelectField
              label="Municipality/Rural Municipality"
              placeholder="Select Municipality"
              options={permMunicipalityOptions}
              value={permMunicipalityId}
              onValueChange={value => setValue('permMunicipalityId', value, { shouldValidate: true })}
              error={errors.permMunicipalityId?.message}
              disabled={!permDistrictId || !permMunicipalityOptions.length}
              required
            />
            <InputField
              label="Ward No."
              placeholder="Enter Ward No."
              {...register('permWardNo')}
              error={errors.permWardNo?.message}
              required
            />
            <InputField
              label="House No. (Optional)"
              placeholder="Enter House No."
              {...register('permHouseNo')}
              error={errors.permHouseNo?.message}
            />
            <InputField
              label="Nearby Landmark (Optional)"
              placeholder="Enter Nearby Landmark"
              {...register('permNearbyLandmark')}
              error={errors.permNearbyLandmark?.message}
            />
          </div>
        </div>
      )}
    </div>
  )
}
