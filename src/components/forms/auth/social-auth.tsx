// 'use client'

// import { signInWithPopup } from 'firebase/auth'
// import { useDispatch } from 'react-redux'
// import { setCredentials } from '@/store/features/auth/authSlice'
// import toast from 'react-hot-toast'
// import { useLoginMutation, useSignupMutation } from '@/store/features/user/userApi'
// import { getGeoLocation } from '@/utils/getGeoLocation'
// import { redirectByRole } from '@/lib/utils'
// import { useState } from 'react'
// import { Icons } from '@/components/custom/icons'
// import TwoFVerification from '@/app/(auth)/auth/login/TwoFVerification'
// import { auth, googleProvider } from '@/utils/firebaseConfig'

// export default function SocialAuth({ role }: { role?: 'buyer' | 'seller' }) {
//   const [isModalOpen, setIsModalOpen] = useState(false)
//   const [user, setUser] = useState<any>(null)
//   const [signup] = useSignupMutation()
//   const [login] = useLoginMutation()
//   const dispatch = useDispatch()

//   const handleGoogleSignIn = async () => {
//     try {
//       const result = await signInWithPopup(auth, googleProvider)
//       const credential = await result.user.getIdToken()
//       const { email, displayName, photoURL } = result.user

//       const geolocation = await getGeoLocation()
//       let response

//       if (role) {
//         const data = { email, name: displayName, avatar: photoURL, role, provider: 'google' }
//         response = await signup({ data, headers: geolocation }).unwrap()
//       } else {
//         const data = { email, name: displayName, provider: 'google' }
//         response = await login({ data, headers: geolocation }).unwrap()
//       }

//       if (response?.twoFactorRequired) {
//         setUser(response)
//         return setIsModalOpen(true)
//       } else {
//         redirectByRole(response.user.role.name)
//       }

//       // store Firebase + backend credentials
//       dispatch(setCredentials({ user: response }))
//     } catch (error: any) {
//       console.error('google login:', error)
//       toast.error(error?.message || 'Google sign-in failed')
//     }
//   }

//   return (
//     <>
//       <div className="mx-auto mb-4 w-full max-w-md px-4 sm:px-6 md:px-4">
//         <button
//           onClick={handleGoogleSignIn}
//           className="flex w-full items-center justify-center rounded-lg border border-gray-300 bg-white px-6 py-2 text-sm font-medium shadow-md"
//         >
//           <Icons.google className="mr-2 h-5 w-5" />
//           <span>Continue with Google</span>
//         </button>
//       </div>

//       <TwoFVerification open={isModalOpen} onClose={() => setIsModalOpen(false)} user={user} />
//     </>
//   )
// }

'use client'

import TwoFVerification from '@/app/(auth)/auth/login/TwoFVerification'
import { redirectByRole } from '@/lib/utils'
import { setCredentials } from '@/store/features/auth/authSlice'
import { useLoginMutation, useSignupMutation } from '@/store/features/user/userApi'
import { getGeoLocation } from '@/utils/getGeoLocation'
import jwt, { type JwtPayload } from 'jsonwebtoken'
import { useRouter, useSearchParams } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import toast from 'react-hot-toast'
import { useDispatch } from 'react-redux'

interface SocialAuthProps {
  role?: 'buyer' | 'seller'
}

function GoogleButton({ role, setIsModalOpen, setUser }: { role?: 'buyer' | 'seller'; setIsModalOpen: any; setUser: any }) {
  const { replace } = useRouter()
  const searchParams = useSearchParams()
  const [signup] = useSignupMutation()
  const [login] = useLoginMutation()
  const dispatch = useDispatch()
  const containerRef = useRef<HTMLDivElement>(null)

  // Get redirect parameter from URL
  const redirectPath = searchParams.get('redirect')

  const handleGoogleSignIn = async (response: { credential?: string }) => {
    if (!response.credential) {
      toast.error('Could not sign in with Google')
      return
    }

    try {
      const decoded = jwt.decode(response.credential) as JwtPayload
      if (!decoded?.email || !decoded?.name) {
        throw new Error('Invalid token payload')
      }
      const geolocation = await getGeoLocation()
      let result
      if (role) {
        const submitData = {
          email: decoded.email,
          name: decoded.name,
          avatar: decoded.picture,
          role,
          provider: 'google',
          oauthToken: response.credential
        }
        result = await signup({ data: submitData, headers: geolocation }).unwrap()
      } else {
        const data = {
          email: decoded.email,
          name: decoded.name,
          provider: 'google',
          oauthToken: response.credential
        }
        const geolocation = await getGeoLocation()
        result = await login({ data, headers: geolocation }).unwrap()
      }
      if (result?.twoFactorRequired) {
        setUser(result)
        return setIsModalOpen(true)
      } else {
        const userRole = result.user.role.name
        redirectByRole(userRole, true, redirectPath || undefined)
        // if (userRole === 'admin') replace('/admin')
        // else if (userRole === 'seller') replace('/seller')
        // else if (userRole === 'buyer') replace('/buyer')
        // else replace('/')
      }

      dispatch(setCredentials({ user: result }))
    } catch (error: any) {
      toast.error(error?.data?.message || 'Google sign-in failed')
    }
  }

  useEffect(() => {
    if (typeof window === 'undefined' || !window.google || !containerRef.current) return

    const containerWidth = containerRef.current.offsetWidth // get exact pixel width

    window.google.accounts.id.initialize({
      client_id: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID!,
      callback: handleGoogleSignIn
    })

    // Pass pixel width instead of "100%"
    ;(window.google.accounts.id.renderButton as any)(containerRef.current, {
      type: 'standard',
      theme: 'outline',
      size: 'large',
      width: containerWidth
    })
  }, [])

  return <div ref={containerRef} className="flex min-h-[44px] w-full items-center justify-center" />
}

export default function SocialAuth({ role }: SocialAuthProps) {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [user, setUser] = useState(false)
  const searchParams = useSearchParams()
  const redirectPath = searchParams.get('redirect')

  return (
    <>
      <div className="mx-auto mb-4 w-full px-4 sm:px-6 md:px-4">
        <GoogleButton role={role} setIsModalOpen={setIsModalOpen} setUser={setUser} />
      </div>
      <TwoFVerification open={isModalOpen} onClose={() => setIsModalOpen(false)} user={user} redirectPath={redirectPath} />
    </>
  )
}
