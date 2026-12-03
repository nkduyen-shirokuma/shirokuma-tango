import { describe, expect, it } from 'vitest'
import { updateLearningProgress } from './learningProgress'
import { createWorkspaceStore, workspaceKey } from './workspaceStore'

const date = new Date('2026-12-01T03:00:00.000Z')
function fixture(raw?: string) {
  const items = new Map<string, string>()
  if (raw) items.set(workspaceKey, raw)
  const store = createWorkspaceStore(() => ({
    getItem: (key) => items.get(key) ?? null, setItem: (key, value) => { items.set(key, value) },
  }))
  return { store, items }
}

describe('learning progress persistence', () => {
  it('preserves legacy progress and favorites while writing review dates and history', () => {
    const { store, items } = fixture()
    const old = JSON.stringify({ schemaVersion: 1, data: {
      'kyouyuu-share': { status: 'learning', favorite: true },
    } })
    items.set('shirokuma-tango:learning-progress', old)
    store.update((workspace) => updateLearningProgress(workspace, 'taiou-handle', 'toggle-favorite', date))
    const result = store.update((workspace) => updateLearningProgress(workspace, 'taiou-handle', 'easy', date))
    expect(result.ok).toBe(true)
    expect(store.read().value.progress).toEqual({
      'kyouyuu-share': { status: 'learning', favorite: true },
      'taiou-handle': { status: 'mastered', favorite: true, reviewedAt: date.toISOString() },
    })
    expect(store.read().value.history).toEqual([{ id: 'taiou-handle', grade: 'easy', at: date.toISOString(), first: true }])
    const snapshot = JSON.parse(items.get(workspaceKey) ?? '')
    expect(snapshot.schemaVersion).toBe(2)
    expect(items.get('shirokuma-tango:learning-progress')).toBe(old)
    store.update((workspace) => updateLearningProgress(workspace, 'taiou-handle', 'again', date))
    expect(store.read().value.schedule['taiou-handle'].lapseCount).toBe(1)
  })

  it('leaves malformed or unsupported data untouched', () => {
    for (const invalid of ['{', '{"schemaVersion":99,"data":{}}']) {
      const { store, items } = fixture(invalid)
      expect(store.update((workspace) => updateLearningProgress(workspace, 'taiou-handle', 'good', date)).ok).toBe(false)
      expect(items.get(workspaceKey)).toBe(invalid)
    }
  })
})
