import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { Skeleton } from '@/components/ui/skeleton'
import { BuyerVerificationFormValues } from '@/schemas/buyer-verification-schema'
import { RootState } from '@/store'
import { useMemo } from 'react'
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

const BuyerAddressDetails = () => {
  const addressData = useSelector((state: RootState) => state.address) as Province[]
  const {
    register,
    setValue,
    formState: { errors },
    watch
  } = useFormContext<BuyerVerificationFormValues>()

  //watch values:
  const tempProvinceId = watch('tempProvinceId')
  const tempDistrictId = watch('tempDistrictId')
  const tempMunicipalityId = watch('tempMunicipalityId')
  const sameAsTemp = watch('sameAsTemp')
  const permProvinceId = watch('permProvinceId')
  const permDistrictId = watch('permDistrictId')
  const permMunicipalityId = watch('permMunicipalityId')

  // util functions=>
  const getDistrictOptions = (provinceId: string) => {
    if (!provinceId) return []
    const selectedProvince = addressData?.find(province => province.id == provinceId)
    return (
      selectedProvince?.districts
        ?.filter(districts => districts.visible)
        ?.map(district => ({
          value: district?.id,
          label: district?.name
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

  // options=>
  const provinceOptions = useMemo(() => {
    return addressData
      ?.filter(province => province.visible)
      ?.map(province => ({
        value: province.id,
        label: province.name
      }))
  }, [addressData])

  const tempDistrictOptions = useMemo(() => getDistrictOptions(tempProvinceId), [tempProvinceId, addressData])
  const tempMunicipalityOptions = useMemo(() => getMunicipalityOptions(tempDistrictId), [tempDistrictId, addressData])

  const permDistrictOptions = useMemo(() => getDistrictOptions(permProvinceId || ''), [permProvinceId, addressData])
  const permMunicipalityOptions = useMemo(() => getMunicipalityOptions(permDistrictId || ''), [permDistrictId, addressData])

  // handlers:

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
      // Copy temporary address to permanent address
      setValue('permProvinceId', watch('tempProvinceId'))
      setValue('permDistrictId', watch('tempDistrictId'))
      setValue('permMunicipalityId', watch('tempMunicipalityId'))
      setValue('permWardNo', watch('tempWardNo'))
      setValue('permHouseNo', watch('tempHouseNo'))
      setValue('permNearbyLandmark', watch('tempNearbyLandmark'))
    }
  }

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
    <div className="rounded-md border border-black/10 p-5">
      {/* header section */}
      <div className="space-y-1">
        <h5 className="text-[15px] font-semibold text-black">Address Details</h5>
        <p className="text-[15px] font-medium text-[#023D54]">
          <span className="font-semibold">Important :</span> Your full address is mandatory for verification purposes. Kindly fill it in to
          proceed.
        </p>
      </div>

      {/* temporary address */}
      <div className="mt-5">
        <h6 className="text-[15px] font-semibold text-black">Temporary Address</h6>
        <div className="mt-3 space-y-4">
          <div className="grid w-full grid-cols-1 items-start gap-5 md:grid-cols-2">
            <SelectField
              label="Province"
              placeholder="Select Province"
              options={provinceOptions as any}
              value={tempProvinceId}
              onValueChange={value => handleProvinceChange('temp', value)}
              error={errors.tempProvinceId?.message}
              required
            />
            <SelectField
              label="District"
              placeholder="Select District"
              options={tempDistrictOptions as any}
              value={tempDistrictId}
              disabled={!tempProvinceId || !tempDistrictOptions.length}
              onValueChange={value => handleDistrictChange('temp', value)}
              error={errors.tempDistrictId?.message}
              required
            />
          </div>
          <SelectField
            label="Municipality/Rural Municipality"
            placeholder="Select Municipality"
            options={tempMunicipalityOptions as any}
            value={tempMunicipalityId}
            disabled={!tempDistrictId || !tempMunicipalityOptions.length}
            onValueChange={value => setValue('tempMunicipalityId', value, { shouldValidate: true })}
            error={errors.tempMunicipalityId?.message}
            required
          />
          <div className="grid w-full grid-cols-1 items-start gap-5 md:grid-cols-2">
            <InputField
              className="w-full"
              type="text"
              required
              {...register('tempWardNo')}
              label="Ward No."
              placeholder="Enter Ward No."
              error={errors.tempWardNo?.message}
            />
            <InputField
              className="w-full"
              type="text"
              {...register('tempHouseNo')}
              label="House No. (Optional)"
              placeholder="Enter House No."
              error={errors.tempHouseNo?.message}
            />
          </div>

          <InputField
            className="w-full"
            type="text"
            {...register('tempNearbyLandmark')}
            label="Nearby Landmark (Optional)"
            placeholder="Enter Nearby Landmark"
            error={errors.tempNearbyLandmark?.message}
          />
        </div>
      </div>

      {/* Same as Temporary Address Checkbox */}
      <div className="mt-5 flex items-center space-x-2">
        <Checkbox className="rounded" id="sameAsTemp" checked={sameAsTemp} onCheckedChange={handleSameAsTemp} />
        <Label htmlFor="sameAsTemp" className="text-sm">
          Same as Temporary Address
        </Label>
      </div>

      {/* Permanent Address */}
      {!sameAsTemp && (
        <div className="mt-5">
          <h6 className="text-[15px] font-semibold text-black">Permanent Address</h6>
          <div className="mt-3 space-y-4">
            <div className="grid w-full grid-cols-1 items-start gap-5 md:grid-cols-2">
              <SelectField
                label="Province"
                placeholder="Select Province"
                options={provinceOptions as any}
                value={permProvinceId}
                onValueChange={value => handleProvinceChange('perm', value)}
                error={errors.permProvinceId?.message}
                required
              />
              <SelectField
                label="District"
                placeholder="Select District"
                options={permDistrictOptions as any}
                value={permDistrictId}
                onValueChange={value => handleDistrictChange('perm', value)}
                error={errors.permDistrictId?.message}
                disabled={!permProvinceId || !permDistrictOptions.length}
                required
              />
            </div>
            <SelectField
              label="Municipality/Rural Municipality"
              placeholder="Select Municipality"
              options={permMunicipalityOptions as any}
              value={permMunicipalityId}
              onValueChange={value => setValue('permMunicipalityId', value, { shouldValidate: true })}
              error={errors.permMunicipalityId?.message}
              disabled={!permDistrictId || !permMunicipalityOptions.length}
              required
            />
            <div className="grid w-full grid-cols-1 items-start gap-5 md:grid-cols-2">
              <InputField
                className="w-full"
                type="text"
                required
                {...register('permWardNo')}
                label="Ward No."
                placeholder="Enter Ward No."
                error={errors.permWardNo?.message}
              />
              <InputField
                className="w-full"
                type="text"
                {...register('permHouseNo')}
                label="House No. (Optional)"
                placeholder="Enter House No."
                error={errors.permHouseNo?.message}
              />
            </div>
            <InputField
              className="w-full"
              type="text"
              {...register('permNearbyLandmark')}
              label="Nearby Landmark (Optional)"
              placeholder="Enter Nearby Landmark"
              error={errors.permNearbyLandmark?.message}
            />
          </div>
        </div>
      )}
    </div>
  )
}

export default BuyerAddressDetails
