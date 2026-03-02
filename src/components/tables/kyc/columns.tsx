'use client'

import { Badge } from '@/components/ui/badge'
import type { ColumnDef } from '@tanstack/react-table'
import { format } from 'date-fns'
import CellAction from './cell-action'

interface VerificationData {
  id: string
  applicationStatus: string
  verificationType: string
  reject_reason: string
  avatar: string
  name: string
  gender: string
  bio: string
  businessName: string
  businessType: string
  companyDescription: string
  tempProvinceId: string
  tempDistrictId: string
  tempMunicipalityId: string
  tempWardNo: string
  tempHouseNo: string
  tempNearbyLandmark: string
  sameAsTemp: boolean
  permProvinceId: string
  permDistrictId: string
  permMunicipalityId: string
  permWardNo: string
  permHouseNo: string
  permNearbyLandmark: string
  bankName: string
  branchName: string
  accountHolderName: string
  accountNumber: string
  userId: string
  visible: boolean
  createdAt: string
  dataShifted: boolean
  buyerId?: string
  sellerId?: string
  tempProvince: TempProvince
  tempDistrict: TempDistrict
  tempMunicipality: TempMunicipality
  permProvince: PermProvince
  permDistrict: PermDistrict
  permMunicipality: PermMunicipality
  user: User
}

export interface TempProvince {
  name: string
  id: string
}

export interface TempDistrict {
  name: string
  id: string
}

export interface TempMunicipality {
  name: string
  id: string
}

export interface PermProvince {
  name: string
  id: string
}

export interface PermDistrict {
  name: string
  id: string
}

export interface PermMunicipality {
  name: string
  id: string
}

export interface User {
  email: string
}

export const columns: ColumnDef<VerificationData>[] = [
  {
    accessorKey: 'name',
    header: 'Applicant',
    cell: ({ row }) => (
      <div className="max-w-[250px]">
        <p className="truncate font-medium" title={row.original.name}>
          {row.original.name}
        </p>
        {row.original.businessName && (
          <p className="text-muted-foreground truncate text-sm" title={row.original.businessName}>
            Business: {row.original.businessName}
          </p>
        )}
      </div>
    )
  },
  {
    accessorKey: 'email',
    header: 'Email',
    cell: ({ row }) => (
      <div>
        <p className="font-medium">{row.original.user?.email}</p>
      </div>
    )
  },
  {
    accessorKey: 'accountType',
    header: 'Account Type',
    cell: ({ row }) => {
      const role = row?.original?.sellerId ? 'seller' : 'buyer'
      return (
        <Badge
          variant="outline"
          className={
            role === 'seller'
              ? 'border-blue-200 bg-blue-100 text-blue-800 hover:bg-blue-200'
              : 'border-green-200 bg-green-100 text-green-800 hover:bg-green-200'
          }
        >
          {role?.charAt?.(0).toUpperCase() + role.slice(1)}
        </Badge>
      )
    }
  },
  {
    accessorKey: 'verificationType',
    header: 'Verification Type',
    cell: ({ row }) => {
      const type = row?.original?.verificationType
      return (
        <Badge
          variant="outline"
          className={
            type === 'business'
              ? 'border-blue-200 bg-blue-100 text-blue-800 hover:bg-blue-200'
              : 'border-green-200 bg-green-100 text-green-800 hover:bg-green-200'
          }
        >
          {type?.charAt?.(0).toUpperCase() + type.slice(1)}
        </Badge>
      )
    }
  },
  {
    accessorKey: 'issuedDate',
    header: 'Issued Date',
    cell: ({ row }) => {
      const date = row.original.createdAt
      if (!date) return 'N/A'
      try {
        return (
          <div className="text-sm">
            <p>{format(new Date(date), 'MMM d, yyyy')}</p>
            {/* <p className="text-muted-foreground text-xs">By: {row.original.issuedBy}</p> */}
          </div>
        )
      } catch {
        return 'Invalid Date'
      }
    }
  },
  {
    accessorKey: 'status',
    header: 'Status',
    cell: ({ row }) => {
      const status = row?.original?.applicationStatus
      return (
        <Badge
          variant="outline"
          className={
            status === 'approved'
              ? 'border-green-200 bg-green-100 text-green-800 hover:bg-green-200'
              : status === 'rejected'
                ? 'border-red-200 bg-red-100 text-red-800 hover:bg-red-200'
                : 'border-yellow-200 bg-yellow-100 text-yellow-800 hover:bg-yellow-200'
          }
        >
          {status?.charAt?.(0).toUpperCase() + status.slice(1)}
        </Badge>
      )
    }
  },
  {
    id: 'actions',
    header: 'Actions',
    cell: ({ row }) => <CellAction data={row.original} />
  }
]
