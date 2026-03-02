'use server'

import { revalidatePath, revalidateTag } from 'next/cache'

// Accepts string OR string[]
export async function tagRevalidate(tag: string | string[]) {
  const tags = Array.isArray(tag) ? tag : [tag]

  if (tags.length > 0) {
    const revalidatePromises = tags.map((k: string) => revalidateTag(k))
    await Promise.all(revalidatePromises)
  }
}

export async function pathRevalidate(path: string | string[]) {
  const paths = Array.isArray(path) ? path : [path]

  if (paths.length > 0) {
    const revalidatePromises = paths.map((k: string) => revalidatePath(k))
    await Promise.all(revalidatePromises)
  }
}
