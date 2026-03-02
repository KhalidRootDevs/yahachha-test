'use client'

import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { useAuth } from '@/hooks/use-auth'
import { useAppDispatch, useAppSelector } from '@/hooks/use-store'
import { formatCurrency } from '@/lib/utils'
import { buyerAndSellerRoutes } from '@/routes/routes'
import { userLogout } from '@/store/features/auth/authSlice'
import { useLazyGetChatQuery } from '@/store/features/chat/chatApi'
import { closeDropdown, openDropdown, selectOpenDropdownId } from '@/store/features/dropdowns/dropdownSlice'
import { useLogoutMutation, useUpdateRoleMutation } from '@/store/features/user/userApi'
import type { IChat } from '@/types'
import socket from '@/utils/socket-info/socket'
import {
  ArrowLeftRight,
  CreditCard,
  LogOut,
  MessageSquare,
  MessageSquareText,
  Settings,
  Shield,
  ShoppingBag,
  Store,
  User
} from 'lucide-react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useEffect, useState, useTransition } from 'react'
import toast from 'react-hot-toast'
import { useSelector } from 'react-redux'
import Avatar from '../shared/Avatar'
import ProfileRatio from '../shared/ProfileRatio'
import { Badge } from '../ui/badge'
import NotificationDropdown from './notification/NotificatonDropdown'

export default function UserNav() {
  const { user } = useAuth()
  const { replace, push } = useRouter()
  const [isPending] = useTransition()
  const [logout, { isLoading }] = useLogoutMutation()
  const [getChats] = useLazyGetChatQuery()
  const chats = useSelector((state: any) => state.chatStore.chats)
  const currentUser = useSelector((state: any) => state.auth.user)
  const [isUnseen, setIsUnseen] = useState(false)
  const [isSwitching, setIsSwitching] = useState(false)
  const pathname = usePathname()
  const [updateRole, { isLoading: updateRoleLoading }] = useUpdateRoleMutation()
  const completionRate = user?.profileCompletion || 0
  const dispatch = useAppDispatch()
  const openDropdownId = useAppSelector(selectOpenDropdownId)
  const role = pathname.split('/')[1] // Extract the first part of the URL (e.g., 'seller' or 'buyer')
  const currentRole = user?.user?.role?.name
  const isSeller = currentRole === 'seller'
  const router = useRouter()

  const handleLogout = async () => {
    try {
      // Then call the logout API
      await logout(null)
        .unwrap()
        .then(() => {
          toast.success('You have successfully logged out')
          router.push('auth/login')
          dispatch(userLogout())
          window.location.reload()
        })
    } catch (err) {
      console.error('Logout error:', err)
      // You might want to show an error toast here
    }
  }

  const handleRoleSwitch = async () => {
    setIsSwitching(true)
    try {
      const newRole = isSeller ? 'buyer' : 'seller'
      const res: any = await updateRole({ role: newRole })
      if (res?.data?.message === 'Role switch done') {
        toast.success(`Switched to ${newRole} mode`)
        replace(!newRole ? '/seller' : '/buyer')
        router.refresh()
        window.location.reload()
      }
    } catch (error) {
      toast.error('Failed to switch role')
      console.error('Role switch error:', error)
    } finally {
      setIsSwitching(false)
    }
  }

  useEffect(() => {
    // Only fetch chats if we're not on the chat page
    if (!pathname.startsWith('/chat')) {
      getChats({}).unwrap()
    }

    return () => {
      socket.off('seen')
    }
  }, [])

  useEffect(() => {
    if (!pathname.startsWith('/chat')) {
      const isUnseen = chats?.find((chat: IChat) => {
        return (
          chat.lastMessage &&
          !chat.seens?.some((user: any) => user.id === currentUser?.userId) &&
          chat.lastMessage?.authorId !== currentUser?.userId
        )
      })
      setIsUnseen(!!isUnseen)
    }
  }, [chats])

  return (
    <div className="flex items-center justify-end gap-5">
      <div className="flex items-center gap-1">
        <Link href={'/chat'} className="relative rounded-full p-2 hover:bg-gray-100">
          <MessageSquareText className="h-5 w-5" />
          {isUnseen && <span className="absolute top-1 right-1 h-2 w-2 rounded-full bg-red-500 ring-2 ring-white"></span>}
        </Link>

        {/* <button className="rounded-full p-2 hover:bg-gray-100"> */}
        <NotificationDropdown />
        {/* </button> */}
      </div>

      <DropdownMenu open={openDropdownId === 'user-nav'} onOpenChange={() => dispatch(closeDropdown())}>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            className="border-border hover:bg-accent relative h-10 w-10 rounded-full border"
            onClick={() => dispatch(openDropdown('user-nav'))}
          >
            <Avatar src={user?.user?.avatar} name={user?.user?.name} className="h-9 w-9" />
          </Button>
        </DropdownMenuTrigger>

        <DropdownMenuContent className="w-80 drop-shadow-2xl" align="end">
          <div className="flex items-center justify-between gap-2 p-4">
            <div className="flex items-center gap-3">
              <Avatar src={user?.user?.avatar} name={user?.user?.name} className="h-12 w-12" fallbackClassName="text-lg" />

              <div className="space-y-1">
                <h4 className="text-sm leading-none font-semibold">{user?.user?.name || ''}</h4>
                <p className="text-muted-foreground text-xs">{user?.user?.email}</p>
                <div className="flex items-center gap-1.5">
                  {user?.user?.role?.name && (
                    <Badge variant="outline" className="px-1 text-[10px] font-normal capitalize">
                      {user.user.role.name}
                    </Badge>
                  )}
                  {user?.verified ? (
                    <Badge className="border-green-500/20 bg-green-500/10 px-1 text-[10px] font-normal text-green-500">Verified</Badge>
                  ) : (
                    <Badge variant="outline" className="border-amber-500/20 bg-amber-500/10 px-1 text-[10px] font-normal text-amber-500">
                      Unverified
                    </Badge>
                  )}
                </div>
              </div>
            </div>
          </div>

          {user?.user?.role?.name && (
            <div className="px-4 pb-3">
              <div className="grid grid-cols-2 gap-4 text-sm text-white">
                <div className="bg-primary space-y-1 rounded-md p-2">
                  <p className="text-xs">{user?.user?.role?.name === 'seller' ? 'Available Balance' : 'Account Balance'}</p>
                  <p className="font-medium">
                    {formatCurrency(
                      user?.user?.role?.name === 'seller' ? Number(user?.availableAmount || 0) : Number(user?.accountBalance || 0)
                    )}
                  </p>
                </div>
                <div className="bg-primary space-y-1 rounded-md p-2">
                  <p className="text-xs text-white"> {user?.user?.role?.name === 'seller' ? 'Secure Amount' : 'Total Spent'}</p>
                  <p className="font-medium">
                    {formatCurrency(
                      Number(user?.user?.role?.name === 'seller' ? Number(user.escrowAmount) || 0 : Number(user?.totalSpent) || 0)
                    )}
                  </p>
                </div>
              </div>
            </div>
          )}

          {currentRole === 'seller' && (
            <div className="px-4 pb-3">
              <div className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">Profile Completion</span>
                  <span className="font-medium">{completionRate}%</span>
                </div>
                <ProfileRatio isValueShow={false} completeRate={completionRate} />
              </div>
            </div>
          )}
          {/* Role Switch Section */}
          <div className="mx-0 mb-3 rounded-lg border p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1">
                  {isSeller ? <Store className="text-primary h-4 w-4" /> : <ShoppingBag className="text-primary h-4 w-4" />}
                  <Label htmlFor="role-switch" className="text-sm font-medium">
                    {isSeller ? 'Seller Mode' : 'Buyer Mode'}
                  </Label>
                </div>
                <ArrowLeftRight className="text-muted-foreground h-3 w-3" />
              </div>
              <div className="flex items-center gap-2">
                {!isSwitching && (
                  <Switch
                    id="role-switch"
                    checked={isSeller}
                    onCheckedChange={handleRoleSwitch}
                    disabled={isSwitching}
                    className="data-[state=checked]:bg-primary"
                  />
                )}
                {isSwitching && <div className="border-primary h-4 w-4 animate-spin rounded-full border-2 border-t-transparent" />}
              </div>
            </div>
            <p className="mt-1 text-xs text-gray-700">
              {isSeller ? 'Switch to buyer mode to browse and purchase items' : 'Switch to seller mode to list and manage your products'}
            </p>
          </div>
          <DropdownMenuSeparator />
          <DropdownMenuGroup>
            {user.user.role.name === 'seller' && (
              <Link href={'/seller/profile'}>
                <DropdownMenuItem className="cursor-pointer">
                  <User className="mr-2 h-4 w-4" />
                  My Profile
                </DropdownMenuItem>
              </Link>
            )}
            <DropdownMenuItem className="cursor-pointer">
              <Link href={buyerAndSellerRoutes.chat} className="flex w-full gap-2">
                <MessageSquare className="mr-2 h-4 w-4" />
                <span>Messages</span>
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem className="cursor-pointer">
              <Link
                href={buyerAndSellerRoutes.setting(
                  user?.user?.role?.name as any,
                  `active=${role === 'seller' ? 'transactions' : 'wallet'}`
                )}
                className="flex w-full gap-2"
              >
                <CreditCard className="mr-2 h-4 w-4" />
                <span>Payments</span>
              </Link>
            </DropdownMenuItem>
          </DropdownMenuGroup>
          <DropdownMenuSeparator />

          <DropdownMenuGroup>
            {!user?.verified && (
              <Link
                href={`/${user?.user?.role?.name}/settings?active=${user?.user?.role?.name == 'buyer' ? 'profile-verification' : 'kyc-verification'}`}
              >
                <DropdownMenuItem className="group cursor-pointer">
                  <Shield className="mr-2 h-4 w-4" />
                  <span>Verification</span>
                  <Badge variant="outline" className="group-hover:text-primary ml-auto transform text-[10px] capitalize duration-300">
                    {!user?.verified && 'not verified'}
                  </Badge>
                </DropdownMenuItem>
              </Link>
            )}
            <Link
              href={buyerAndSellerRoutes.setting(user?.user?.role?.name === 'seller' ? 'seller' : 'buyer')}
              className="flex w-full gap-2"
            >
              <DropdownMenuItem className="w-full cursor-pointer">
                <Settings className="mr-2 h-4 w-4" />
                <span>Settings</span>
              </DropdownMenuItem>
            </Link>
          </DropdownMenuGroup>

          <DropdownMenuSeparator />

          <DropdownMenuItem disabled={isLoading || isPending} className="text-destructive cursor-pointer" onClick={handleLogout}>
            <LogOut className="mr-2 h-4 w-4" />
            <span>{isLoading || isPending ? 'Logging out...' : 'Log out'}</span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}
