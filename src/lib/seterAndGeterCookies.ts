'use server'
import { cookies } from 'next/headers'

// set cookie data
export async function setCookie(keyName: any, value: any, stringify = true) {
  const cookieStore = await cookies()
  cookieStore.set({
    name: keyName,
    domain: process.env.NEXT_PUBLIC_DEVELOP_MODE === 'development' ? '/' : '.yahachha.com',
    value: stringify ? JSON.stringify(value) : value
    // httpOnly: true, // accessible only by server
    // path: "/",       // available everywhere
    // secure: process.env.NODE_ENV === "production", // only send over HTTPS in production
    // sameSite: "lax", // helps with CSRF protection
  })
}

// Get a cookie by key
export async function getCookie(keyName: string) {
  const cookieStore = await cookies()
  const cookie = cookieStore.get(keyName)

  if (!cookie?.value) return null

  try {
    return JSON.parse(cookie.value)
  } catch {
    return cookie.value
  }
}

// Optional: get all cookies as an object
export async function getAllCookies() {
  const cookieStore = await cookies()
  const allCookies = cookieStore.getAll() // returns array of { name, value }
  const cookieObj: Record<string, string> = {}
  allCookies.forEach(c => {
    cookieObj[c.name] = c.value
  })
  return cookieObj
}

// Function to delete a cookie by key
export async function deleteCookie(keyName: string) {
  const cookieStore = await cookies()
  cookieStore.delete(keyName)
}
