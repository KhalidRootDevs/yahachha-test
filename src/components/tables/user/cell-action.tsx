'use client'

import { checkAccess } from '@/app/(admin)/permission/permission'
import AlertModal from '@/components/custom/alert-modal'
import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import { Label } from '@/components/ui/label'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { cn } from '@/lib/utils'
import { useUpdateOneSellerMutation } from '@/store/features/seller/sellerApi'
import { useUpdateUserMutation } from '@/store/features/user/userApi'
import { format } from 'date-fns'
import { Ban, CalendarIcon, CheckCircle, Clock, CreditCard, Eye, Flag, FlagOff, MoreHorizontal, ShieldAlert, ShieldOff } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import toast from 'react-hot-toast'

interface CellActionProps {
  data: any
}

const NID_verificationPermission = checkAccess('seller', 'NID_verification').status
const blockPermission = checkAccess('seller', 'block').status

export default function CellAction({ data }: CellActionProps) {
  const router = useRouter()
  const [updateUser] = useUpdateUserMutation()
  const [updateSeller] = useUpdateOneSellerMutation()

  const [banModalOpen, setBanModalOpen] = useState(false)
  const [suspensionModalOpen, setSuspensionModalOpen] = useState(false)
  const [restrictionModalOpen, setRestrictionModalOpen] = useState(false)
  const [flagModalOpen, setFlagModalOpen] = useState(false)

  const [loading, setLoading] = useState(false)

  // Restriction date state
  const [restrictionDate, setRestrictionDate] = useState<Date | undefined>(
    data.proposal_ban_until ? new Date(data.proposal_ban_until) : undefined
  )

  const isSeller = data.role === 'seller'
  const hasNid = isSeller && (data.nid || data.nidFront || data.nidBack)

  // Check current states from data
  const isRestricted = data.proposal_ban || false
  const isFlagged = data.flagged || false

  // Permanent Ban
  const handlePermanentBan = async () => {
    try {
      setLoading(true)
      await updateUser({
        id: data.id,
        data: { blocked: !data.blocked }
      }).unwrap()

      toast.success(`User ${data.blocked ? 'unbanned' : 'permanently banned'} successfully.`)
      router.refresh()
    } catch (error: any) {
      toast.error(error.data?.message || 'Something went wrong.')
    } finally {
      setLoading(false)
      setBanModalOpen(false)
    }
  }

  // One-month Suspension
  const handleSuspension = async () => {
    try {
      setLoading(true)

      // Calculate date: current date + 1 month at 23:59:59
      const suspensionEndDate = new Date()
      suspensionEndDate.setMonth(suspensionEndDate.getMonth() + 1)
      suspensionEndDate.setHours(23, 59, 59, 999)

      await updateUser({
        id: data.id,
        data: {
          blocked: true,
          blockedUntil: suspensionEndDate.toISOString()
        }
      }).unwrap()

      toast.success('User suspended for one month successfully.')
      router.refresh()
    } catch (error: any) {
      toast.error(error.data?.message || 'Failed to suspend user.')
    } finally {
      setLoading(false)
      setSuspensionModalOpen(false)
    }
  }

  // Restriction on Applying - Restrict
  const handleRestrict = async () => {
    if (!restrictionDate) {
      toast.error('Please select a restriction end date.')
      return
    }

    try {
      setLoading(true)

      // Set time to end of day (23:59:59)
      const endDate = new Date(restrictionDate)
      endDate.setHours(23, 59, 59, 999)

      await updateSeller({
        id: data.sellerId,
        data: {
          proposal_ban: true,
          proposal_ban_until: endDate.toISOString()
        }
      }).unwrap()

      toast.success('Job application restriction applied successfully.')
      router.refresh()
    } catch (error: any) {
      toast.error(error.data?.message || 'Failed to apply restriction.')
    } finally {
      setLoading(false)
      setRestrictionModalOpen(false)
    }
  }

  // Restriction on Applying - Unrestrict
  const handleUnrestrict = async () => {
    try {
      setLoading(true)

      await updateSeller({
        id: data.sellerId,
        data: {
          proposal_ban: false,
          proposal_ban_until: null
        }
      }).unwrap()

      toast.success('Job application restriction removed successfully.')
      router.refresh()
    } catch (error: any) {
      toast.error(error.data?.message || 'Failed to remove restriction.')
    } finally {
      setLoading(false)
      setRestrictionModalOpen(false)
    }
  }

  // Flag for Internal Inquiry - Flag
  const handleFlag = async () => {
    try {
      setLoading(true)

      await updateSeller({
        id: data.sellerId,
        data: {
          flagged: true
        }
      }).unwrap()

      toast.success('User flagged for internal inquiry successfully.')
      router.refresh()
    } catch (error: any) {
      toast.error(error.data?.message || 'Failed to flag user.')
    } finally {
      setLoading(false)
      setFlagModalOpen(false)
    }
  }

  // Flag for Internal Inquiry - Unflag
  const handleUnflag = async () => {
    try {
      setLoading(true)

      await updateSeller({
        id: data.sellerId,
        data: {
          flagged: false
        }
      }).unwrap()

      toast.success('Internal inquiry flag removed successfully.')
      router.refresh()
    } catch (error: any) {
      toast.error(error.data?.message || 'Failed to remove flag.')
    } finally {
      setLoading(false)
      setFlagModalOpen(false)
    }
  }

  const role = data.role === 'buyer' || data.role === 'seller' ? data.role : 'admin'

  return (
    <>
      {/* Permanent Ban Modal */}
      <AlertModal
        isOpen={banModalOpen}
        onClose={() => setBanModalOpen(false)}
        onConfirm={handlePermanentBan}
        loading={loading}
        title={data.blocked ? 'Unban User' : 'Permanently Ban User'}
        description={`Are you sure you want to ${data.blocked ? 'unban' : 'permanently ban'} this user? ${
          !data.blocked
            ? 'This will permanently restrict their access to the platform.'
            : 'This will restore their full access to the platform.'
        }`}
      />

      {/* One-Month Suspension Modal */}
      <AlertModal
        isOpen={suspensionModalOpen}
        onClose={() => setSuspensionModalOpen(false)}
        onConfirm={handleSuspension}
        loading={loading}
        title="Suspend User for One Month"
        description="This will temporarily suspend the user's account for 30 days. They will be automatically unbanned after this period. Do you want to proceed?"
      />

      {/* Restriction Dialog - Restrict */}
      {!isRestricted && (
        <Dialog open={restrictionModalOpen && !isRestricted} onOpenChange={setRestrictionModalOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Restrict Job Applications</DialogTitle>
              <DialogDescription>Select an end date to restrict this seller from applying to new job postings.</DialogDescription>
            </DialogHeader>

            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="restriction-date" className="text-sm font-medium">
                  Restriction End Date
                </Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      id="restriction-date"
                      variant="outline"
                      className={cn('w-full justify-start text-left font-normal', !restrictionDate && 'text-muted-foreground')}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {restrictionDate ? format(restrictionDate, 'PPP') : 'Select end date'}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={restrictionDate}
                      onSelect={setRestrictionDate}
                      disabled={date => date < new Date()}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
                {restrictionDate && (
                  <p className="text-muted-foreground text-xs">Restriction will end at {format(restrictionDate, 'PPP')} at 11:59:59 PM</p>
                )}
              </div>
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={() => setRestrictionModalOpen(false)} disabled={loading}>
                Cancel
              </Button>
              <Button onClick={handleRestrict} disabled={loading || !restrictionDate}>
                {loading ? 'Applying...' : 'Apply Restriction'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}

      {/* Restriction Dialog - Unrestrict */}
      {isRestricted && (
        <AlertModal
          isOpen={restrictionModalOpen && isRestricted}
          onClose={() => setRestrictionModalOpen(false)}
          onConfirm={handleUnrestrict}
          loading={loading}
          title="Remove Job Application Restriction"
          description={`This user is currently restricted from applying to jobs${
            data.proposal_ban_until ? ` until ${format(new Date(data.proposal_ban_until), 'PPP')}` : ''
          }. Do you want to remove this restriction?`}
        />
      )}

      {/* Flag Dialog - Flag */}
      {!isFlagged && (
        <AlertModal
          isOpen={flagModalOpen && !isFlagged}
          onClose={() => setFlagModalOpen(false)}
          onConfirm={handleFlag}
          loading={loading}
          title="Flag for Internal Inquiry"
          description="This will mark the user's account for internal review and investigation. The user will not be notified about this flag. Do you want to proceed?"
        />
      )}

      {/* Flag Dialog - Unflag */}
      {isFlagged && (
        <AlertModal
          isOpen={flagModalOpen && isFlagged}
          onClose={() => setFlagModalOpen(false)}
          onConfirm={handleUnflag}
          loading={loading}
          title="Remove Internal Inquiry Flag"
          description="This will remove the internal inquiry flag from this user's account. Do you want to proceed?"
        />
      )}

      {(NID_verificationPermission || blockPermission) && (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="h-8 w-8 p-0 hover:bg-gray-200">
              <span className="sr-only">Open menu</span>
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel>Actions</DropdownMenuLabel>

            <DropdownMenuItem onClick={() => router.push(`/admin/user/${role}/${data.id}`)}>
              <Eye className="mr-2 h-4 w-4" />
              View Details
            </DropdownMenuItem>

            {NID_verificationPermission && hasNid && (
              <DropdownMenuItem onClick={data.onViewNid}>
                <CreditCard className="mr-2 h-4 w-4" />
                View NID
              </DropdownMenuItem>
            )}

            {blockPermission && isSeller && (
              <>
                <DropdownMenuSeparator />
                <DropdownMenuLabel className="text-muted-foreground text-xs">Moderation Actions</DropdownMenuLabel>

                <DropdownMenuItem onClick={() => setBanModalOpen(true)}>
                  {data.blocked ? (
                    <>
                      <CheckCircle className="mr-2 h-4 w-4" />
                      Unban User
                    </>
                  ) : (
                    <>
                      <Ban className="mr-2 h-4 w-4" />
                      Permanently Ban User
                    </>
                  )}
                </DropdownMenuItem>

                {!data.blocked && (
                  <>
                    <DropdownMenuItem onClick={() => setSuspensionModalOpen(true)}>
                      <Clock className="mr-2 h-4 w-4" />
                      One-Month Suspension
                    </DropdownMenuItem>

                    <DropdownMenuItem onClick={() => setRestrictionModalOpen(true)}>
                      {isRestricted ? (
                        <>
                          <ShieldOff className="mr-2 h-4 w-4" />
                          Remove Job Restriction
                        </>
                      ) : (
                        <>
                          <ShieldAlert className="mr-2 h-4 w-4" />
                          Restrict Job Applications
                        </>
                      )}
                    </DropdownMenuItem>

                    <DropdownMenuItem onClick={() => setFlagModalOpen(true)}>
                      {isFlagged ? (
                        <>
                          <FlagOff className="mr-2 h-4 w-4" />
                          Remove Inquiry Flag
                        </>
                      ) : (
                        <>
                          <Flag className="mr-2 h-4 w-4" />
                          Flag for Inquiry
                        </>
                      )}
                    </DropdownMenuItem>
                  </>
                )}
              </>
            )}

            {blockPermission && !isSeller && (
              <>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => setBanModalOpen(true)}>
                  {data.blocked ? (
                    <>
                      <CheckCircle className="mr-2 h-4 w-4" />
                      Unban User
                    </>
                  ) : (
                    <>
                      <Ban className="mr-2 h-4 w-4" />
                      Ban User
                    </>
                  )}
                </DropdownMenuItem>
              </>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      )}
    </>
  )
}
