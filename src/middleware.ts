import { jwtVerify } from 'jose'
import type { NextRequest } from 'next/server'
import { NextResponse } from 'next/server'
import { generateFingerprint } from './lib/generateFingerprint'
import { setCookie } from './lib/seterAndGeterCookies'
import { AUTH_ROUTES, MOBILE_ROUTES, PUBLIC_ROUTES, SHARED_ROUTES } from './utils/route-access'

const JWT_SECRET = new TextEncoder().encode(process.env.JWT_SECRET || '68ebf9ccf1ddcd64b9f8ba8a467bc9edb4ab8e8f')

export type UserData = {
  id: string
  email: string
  name: string
  role: 'buyer' | 'seller' | 'admin'
}

async function getUserFromCookie(request: NextRequest): Promise<UserData | null> {
  try {
    const cookie = request.cookies.get('yahachha')?.value
    if (!cookie) return null

    const { payload } = await jwtVerify(cookie, JWT_SECRET)

    return payload as UserData
  } catch (error) {
    return null
  }
}

// Helper function to add noindex headers for preview deployments
function addNoindexHeader(response: NextResponse, isPreview: boolean): NextResponse {
  if (isPreview) {
    response.headers.set('X-Robots-Tag', 'noindex, nofollow')
  }
  return response
}

export async function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname
  const host = request.headers.get('host') || ''
  const fingerprintExjest = request.cookies.get('fingerprint')?.value
  if (!fingerprintExjest) {
    await setCookie('fingerprint', generateFingerprint(), false)
  }

  // Get session from cookie
  const user = await getUserFromCookie(request)
  const isAuthenticated = !!user
  const userRole = user?.role || null

  // Check if this is a preview/non-production deployment
  const isPreview =
    host.endsWith('.vercel.app') ||
    host.startsWith('preview.') ||
    host === 'staging.yahachha.com' ||
    host === 'yahachha-frontend-yaha-chha.vercel.app'

  // Authenticated users
  if (isAuthenticated) {
    if (path.startsWith('/admin/user') && userRole === 'admin') {
      return addNoindexHeader(NextResponse.next(), isPreview)
    }
    // Prevent access to public pages
    if (PUBLIC_ROUTES.includes(path)) {
      if (path.startsWith('/unsubscribe')) {
        return addNoindexHeader(NextResponse.next(), isPreview)
      }
      if (AUTH_ROUTES.includes(path) || ['/'].includes(path)) {
        return addNoindexHeader(NextResponse.redirect(new URL(`/${userRole}`, request.url)), isPreview)
      } else {
        return addNoindexHeader(NextResponse.next(), isPreview)
      }
    }
    // Allow access to shared routes on buyer and seller roles
    if (SHARED_ROUTES.some(route => path.startsWith(route))) {
      return addNoindexHeader(NextResponse.next(), isPreview)
    }

    // Prevent access to auth pages
    if (AUTH_ROUTES.includes(path)) {
      return addNoindexHeader(NextResponse.redirect(new URL(`/${userRole}`, request.url)), isPreview)
    }

    // Role-based access control
    if (path.includes('/seller') && userRole !== 'seller') {
      return addNoindexHeader(NextResponse.redirect(new URL(`/${userRole}`, request.url)), isPreview)
    }

    if (path.includes('/buyer') && userRole !== 'buyer') {
      return addNoindexHeader(NextResponse.redirect(new URL(`/${userRole}`, request.url)), isPreview)
    }

    if (path.includes('/admin') && userRole !== 'admin') {
      return addNoindexHeader(NextResponse.redirect(new URL(`/${userRole}`, request.url)), isPreview)
    }

    return addNoindexHeader(NextResponse.next(), isPreview)
  }

  // Allow all payment status routes
  if (path.includes('/payment')) {
    return addNoindexHeader(NextResponse.next(), isPreview)
  }
  if (path.includes('/blog')) {
    return addNoindexHeader(NextResponse.next(), isPreview)
  }

  const isUnprotected = [...PUBLIC_ROUTES, ...AUTH_ROUTES, ...MOBILE_ROUTES].some(route => path === route)
  if (!isUnprotected) {
    const loginUrl = new URL('/auth/login', request.url)
    loginUrl.searchParams.set('redirect', path)
    return addNoindexHeader(NextResponse.redirect(loginUrl), isPreview)
  }

  // Add noindex headers for preview deployments
  return addNoindexHeader(NextResponse.next(), isPreview)
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico|robots.txt|sitemap.*|manifest.*|images|icons|logo|assets).*)']
}
