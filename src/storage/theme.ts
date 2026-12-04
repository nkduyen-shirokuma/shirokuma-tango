import { z } from 'zod'

const themeSchema = z.enum(['light', 'dark'])
const themeStorageKey = 'shirokuma-tango:theme'

export type Theme = z.infer<typeof themeSchema>
type ThemeStorage = Pick<Storage, 'getItem' | 'setItem'>

export function readTheme(storage: ThemeStorage): Theme {
  try {
    const result = themeSchema.safeParse(storage.getItem(themeStorageKey))
    return result.success ? result.data : 'light'
  } catch {
    return 'light'
  }
}

export function saveTheme(storage: ThemeStorage, theme: Theme): boolean {
  try {
    storage.setItem(themeStorageKey, theme)
    return true
  } catch {
    return false
  }
}
