import { emptyWorkspace, workspaceSchema, type Workspace } from '../domain/workspace'
import { createLocalStore } from './localStore'
import { createLegacyStores } from './stores'

export const workspaceKey = 'shirokuma-tango:workspace'
type StorageAccess = Pick<Storage, 'getItem' | 'setItem'>
export type WorkspaceRead = { status: 'ok' | 'invalid' | 'unavailable'; value: Workspace; migrated: boolean }

export function createWorkspaceStore(getStorage: () => StorageAccess = () => window.localStorage) {
  function read(): WorkspaceRead {
    const fallback = emptyWorkspace()
    try {
      const storage = getStorage()
      const current = createLocalStore('workspace', workspaceSchema, () => storage, 2).read()
      if (current.status === 'ok') return { status: 'ok', value: current.value, migrated: false }
      if (current.status !== 'missing') return { status: current.status, value: fallback, migrated: false }

      const legacy = createLegacyStores(() => storage)
      const personal = legacy.personal.read()
      const progress = legacy.progress.read()
      const preferences = legacy.preferences.read()
      const theme = storage.getItem('shirokuma-tango:theme')
      fallback.personal = personal.status === 'ok' ? personal.value : []
      fallback.progress = progress.status === 'ok' ? progress.value : {}
      fallback.preferences.showFurigana = preferences.status === 'ok' ? preferences.value.showFurigana : true
      fallback.preferences.theme = theme === 'dark' ? 'dark' : 'light'
      const unavailable = [personal, progress, preferences].some(({ status }) => status === 'unavailable')
      const invalid = [personal, progress, preferences].some(({ status }) => status === 'invalid')
      return { status: unavailable ? 'unavailable' : invalid ? 'invalid' : 'ok', value: fallback, migrated: true }
    } catch {
      return { status: 'unavailable', value: fallback, migrated: false }
    }
  }

  function update(transform: (current: Workspace) => Workspace, expected?: Workspace) {
    const current = read()
    if (current.status !== 'ok') return { ok: false as const, message: 'Không thể ghi đè dữ liệu cục bộ lỗi hoặc không hỗ trợ.' }
    if (expected && JSON.stringify(current.value) !== JSON.stringify(expected)) {
      return { ok: false as const, message: 'Dữ liệu đã thay đổi. Hãy xem trước lại rồi thử lại.' }
    }
    try {
      const value = workspaceSchema.parse(transform(current.value))
      if (createLocalStore('workspace', workspaceSchema, getStorage, 2).write(value)) return { ok: true as const, value }
      return { ok: false as const, message: 'Không lưu được. Hãy kiểm tra quyền lưu hoặc dung lượng trình duyệt.' }
    } catch (error) {
      return { ok: false as const, message: error instanceof Error ? error.message : 'Dữ liệu không hợp lệ.' }
    }
  }

  return { read, update }
}

export const workspaceStore = createWorkspaceStore()
