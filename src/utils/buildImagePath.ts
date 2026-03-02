import { getAllCookies } from '@/lib/seterAndGeterCookies'

export function buildImagePath(pathname: string | null | undefined, secure = false) {
  if (!pathname) return ''

  const { token, url: xUrl } = getAuthDataFromLocalStorage()
  if (!pathname.includes(xUrl) && (pathname.includes('https') || pathname.includes('http'))) {
    return pathname
  }

  // current timestamp in seconds
  const now = Math.floor(Date.now() / 1000)
  const newExpires = now + 5 * 60
  const expiryDate = new Date(newExpires * 1000)

  const formatted = new Intl.DateTimeFormat('en-US', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true
  }).format(expiryDate)
  // update only the expires part of the token
  const updatedToken = token.replace(/expires=\d+/, `expires=${newExpires}`)

  // decide which token to use based on current expiry in token
  const match = token.match(/expires=(\d+)/)
  const currentExpires = match ? parseInt(match[1], 10) : 0
  const selectedToken = currentExpires > now ? token : updatedToken

  if (pathname.includes(xUrl)) {
    const basePath = pathname.split('?')[0]
    return `${basePath}${selectedToken}`
  }

  // Construct path with token as query param
  return `${xUrl}/${pathname}${selectedToken}`
}
export async function buildImagePathServer(pathname: string | null | undefined, secure = false) {
  if (!pathname) return ''

  const { token, url: xUrl } = await getAccessToken()
  if (!pathname.includes(xUrl) && (pathname.includes('https') || pathname.includes('http'))) {
    return pathname
  }

  // current timestamp in seconds
  const now = Math.floor(Date.now() / 1000)
  const newExpires = now + 5 * 60
  const expiryDate = new Date(newExpires * 1000)

  const formatted = new Intl.DateTimeFormat('en-US', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true
  }).format(expiryDate)

  // update only the expires part of the token
  const updatedToken = token.replace(/expires=\d+/, `expires=${newExpires}`)

  // decide which token to use based on current expiry in token
  const match = token.match(/expires=(\d+)/)
  const currentExpires = match ? parseInt(match[1], 10) : 0
  const selectedToken = currentExpires > now ? token : updatedToken

  if (pathname.includes(xUrl)) {
    const basePath = pathname.split('?')[0]
    return `${basePath}${selectedToken}`
  }

  // Construct path with token as query param
  return `${xUrl}/${pathname}${selectedToken}`
}

export async function getAccessToken() {
  const allCookiesData = await getAllCookies()
  const token = allCookiesData.token
  const xUrl = allCookiesData['x-url']
  return {
    token,
    url: xUrl
  }
}

export async function saveAuthDataToLocalStorage() {
  const { token, url: xUrl } = await getAccessToken()
  localStorage.setItem('token', token)
  localStorage.setItem('x-url', xUrl)
}
export function getAuthDataFromLocalStorage() {
  const token = localStorage.getItem('token') || ''
  const xUrl = localStorage.getItem('x-url') || ''
  return { token, url: xUrl }
}

// ✅ Usage example
// (async () => {
//     console.log(await buildImagePath("https://s33.yahachha.com/files/profile.png"));
//     console.log(await buildImagePath("/profile.png"));
// })();
