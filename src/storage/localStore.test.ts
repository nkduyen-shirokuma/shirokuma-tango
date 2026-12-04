import { describe, expect, it } from 'vitest'
import { z } from 'zod'
import { createLocalStore } from './localStore'

const key = 'shirokuma-tango:preferences'
const schema = z.strictObject({ showFurigana: z.boolean() })

function fixture() {
  const entries = new Map<string, string>()
  const storage = {
    getItem: (name: string) => entries.get(name) ?? null,
    setItem: (name: string, value: string) => { entries.set(name, value) },
  }
  return { entries, store: createLocalStore('preferences', schema, () => storage) }
}

describe('localStore', () => {
  it('persists versioned preferences, including false', () => {
    const { entries, store } = fixture()
    expect(store.read()).toEqual({ status: 'missing' })
    expect(store.write({ showFurigana: false })).toBe(true)
    expect(JSON.parse(entries.get(key) ?? '')).toEqual({ schemaVersion: 1, data: { showFurigana: false } })
    expect(store.read()).toEqual({ status: 'ok', value: { showFurigana: false } })
  })

  it.each(['{', '{"schemaVersion":2,"data":{"showFurigana":false}}', '{"schemaVersion":1,"data":{"showFurigana":"false"}}'])(
    'preserves existing invalid or unsupported data %s',
    (raw) => {
      const { entries, store } = fixture()
      entries.set(key, raw)
      expect(store.read()).toEqual({ status: 'invalid' })
      expect(store.write({ showFurigana: true })).toBe(false)
      expect(entries.get(key)).toBe(raw)
    },
  )

  it('reports unavailable storage and handles write failures', () => {
    const unavailable = createLocalStore('preferences', schema, () => { throw new Error('Blocked') })
    expect(unavailable.read()).toEqual({ status: 'unavailable' })
    expect(unavailable.write({ showFurigana: true })).toBe(false)

    const readOnly = createLocalStore('preferences', schema, () => ({
      getItem: () => null,
      setItem: () => { throw new Error('Quota exceeded') },
    }))
    expect(readOnly.write({ showFurigana: true })).toBe(false)
  })
})
