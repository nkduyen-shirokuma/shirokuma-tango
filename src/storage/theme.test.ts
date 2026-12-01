import { describe, expect, it } from 'vitest'
import { readTheme, saveTheme } from './theme'

function createStorage() {
  const entries = new Map<string, string>()
  return {
    getItem: (key: string) => entries.get(key) ?? null,
    setItem: (key: string, value: string) => { entries.set(key, value) },
  }
}

describe('theme preferences', () => {
  it('defaults to light when there is no valid saved preference', () => {
    const storage = createStorage()
    expect(readTheme(storage)).toBe('light')

    storage.setItem('shirokuma-tango:theme', 'invalid')
    expect(readTheme(storage)).toBe('light')
  })

  it('persists both theme selections', () => {
    const storage = createStorage()
    expect(saveTheme(storage, 'dark')).toBe(true)
    expect(readTheme(storage)).toBe('dark')
    expect(saveTheme(storage, 'light')).toBe(true)
    expect(readTheme(storage)).toBe('light')
  })

  it('keeps the app usable when storage is unavailable', () => {
    const unavailable = () => { throw new Error('Storage unavailable') }
    const storage = { getItem: unavailable, setItem: unavailable }
    expect(readTheme(storage)).toBe('light')
    expect(saveTheme(storage, 'dark')).toBe(false)
  })
})
