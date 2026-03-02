import { ISettings } from '@/types'
import { decodeBase64 } from './utils'

type SettingKey = keyof ISettings

let decodedSettings: ISettings | null = null

function loadSettings(): ISettings | null {
  try {
    if (typeof window === 'undefined') {
      return null
    }
    const raw = localStorage.getItem('settingsPub')
    if (!raw) throw new Error('No settings found in localStorage.')

    const decoded = decodeBase64(raw)
    // const parsed = JSON.parse(decoded)

    // Validate required fields minimally (optional)
    if (typeof decoded !== 'object' || !decoded.amountMin) {
      throw new Error('Invalid settings data.')
    }

    return decoded as ISettings
  } catch (err) {
    console.error('Error loading settings:', err)
    return null
  }
}

export function GetSettings(): ISettings | null
export function GetSettings<K extends SettingKey>(key: K): ISettings[K] | null
export function GetSettings<K extends SettingKey[]>(keys: K): Partial<Pick<ISettings, K[number]>> | null
export function GetSettings(keyOrKeys?: SettingKey | SettingKey[]) {
  if (!decodedSettings) {
    decodedSettings = loadSettings()
  }

  if (!decodedSettings) return null // error in decoding

  if (!keyOrKeys) {
    return decodedSettings
  }

  if (typeof keyOrKeys === 'string') {
    return decodedSettings[keyOrKeys] ?? null
  }

  if (Array.isArray(keyOrKeys)) {
    const result: Partial<Record<SettingKey, ISettings[SettingKey] | null>> = {}
    keyOrKeys.forEach(key => {
      result[key] = decodedSettings![key] ?? null
    })
    return result
  }

  return null
}
