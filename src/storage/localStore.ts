import { z } from 'zod'
const storageSchemaVersion = 1

type StorageAccess = Pick<Storage, 'getItem' | 'setItem'>
type StoreRead<Value> =
  | { status: 'ok'; value: Value }
  | { status: 'missing' | 'invalid' | 'unavailable' }

export function createLocalStore<Value>(
  name: string,
  schema: z.ZodType<Value>,
  getStorage: () => StorageAccess = () => window.localStorage,
) {
  const key = `shirokuma-tango:${name}`
  const envelope = z.strictObject({ schemaVersion: z.literal(storageSchemaVersion), data: schema })

  function readFrom(storage: StorageAccess): StoreRead<Value> {
    const raw = storage.getItem(key)
    if (raw === null) return { status: 'missing' }

    try {
      const result = envelope.safeParse(JSON.parse(raw))
      return result.success ? { status: 'ok', value: result.data.data } : { status: 'invalid' }
    } catch {
      return { status: 'invalid' }
    }
  }

  return {
    read(): StoreRead<Value> {
      try {
        return readFrom(getStorage())
      } catch {
        return { status: 'unavailable' }
      }
    },
    write(value: Value): boolean {
      const result = envelope.safeParse({ schemaVersion: storageSchemaVersion, data: value })
      if (!result.success) return false

      try {
        const storage = getStorage()
        if (readFrom(storage).status === 'invalid') return false
        storage.setItem(key, JSON.stringify(result.data))
        return true
      } catch {
        return false
      }
    },
  }
}
