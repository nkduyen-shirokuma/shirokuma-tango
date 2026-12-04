import { describe, expect, it } from 'vitest'
import { emptyWorkspace } from '../domain/workspace'
import { exportBackup, parseBackup } from '../domain/vocabularyTransfer'
import { createWorkspaceStore, workspaceKey } from './workspaceStore'

function fixture() {
  const values = new Map<string, string>()
  const store = createWorkspaceStore(() => ({
    getItem: (key) => values.get(key) ?? null, setItem: (key, value) => { values.set(key, value) },
  }))
  return { values, store }
}

describe('workspace transactions', () => {
  it('migrates known v1 stores lazily and keeps the versioned keys intact', () => {
    const { values, store } = fixture()
    values.set('shirokuma-tango:theme', 'dark')
    values.set('shirokuma-tango:preferences', '{"schemaVersion":1,"data":{"showFurigana":false}}')
    values.set('shirokuma-tango:personal-vocabulary', '{"schemaVersion":1,"data":[{"id":"user-note","term":"メモ","reading":"めも","sinoVietnamese":null,"meaningVi":"Ghi chú"}]}')
    expect(store.read()).toMatchObject({ migrated: true, value: {
      preferences: { showFurigana: false, theme: 'dark' }, personal: [{ id: 'user-note' }],
    } })
    expect(values.has(workspaceKey)).toBe(false)
    expect(store.update((current) => current).ok).toBe(true)
    expect(store.read().migrated).toBe(false)
    expect(values.get('shirokuma-tango:theme')).toBe('dark')
  })

  it('restores as one write and rejects invalid, stale or quota-failed restores without data loss', () => {
    const { values, store } = fixture()
    const before = store.read().value
    expect(store.update((current) => ({ ...current, goals: { newWords: 3, reviews: 4 } })).ok).toBe(true)
    const raw = values.get(workspaceKey)
    const restored = parseBackup(exportBackup(before, new Date()))
    expect(store.update(() => restored, before).ok).toBe(false)
    expect(store.update(() => parseBackup({ schemaVersion: 999 })).ok).toBe(false)
    expect(values.get(workspaceKey)).toBe(raw)
    const fails = createWorkspaceStore(() => ({
      getItem: (key) => values.get(key) ?? null, setItem: () => { throw new Error('Quota exceeded') },
    }))
    expect(fails.update(() => restored).ok).toBe(false)
    expect(values.get(workspaceKey)).toBe(raw)
    expect(store.update(() => restored, store.read().value).ok).toBe(true)
    expect(store.read().value).toEqual(emptyWorkspace())
  })

  it('preserves raw unsupported legacy data and blocks writes', () => {
    const { values, store } = fixture()
    values.set('shirokuma-tango:learning-progress', '{"schemaVersion":99,"data":{}}')
    expect(store.read().status).toBe('invalid')
    expect(store.update(() => emptyWorkspace()).ok).toBe(false)
    expect(values.has(workspaceKey)).toBe(false)
    expect(values.get('shirokuma-tango:learning-progress')).toContain('99')
  })
})

describe('AI inbox persistence', () => {
  it('persists optional AI data by reusing the v2 workspace envelope', () => {
    const { store } = fixture()
    const first = store.read().value
    const result = store.update((workspace) => ({
      ...workspace, ai: { preferences: {
        provider: 'dot', task: 'extract-text', department: '', topic: '', level: 'N4 đến dưới N3',
        difficulty: '', priority: '', count: 10,
      }, batches: [] },
    }), first)
    expect(result.ok).toBe(true)
    expect(store.read().value.ai?.preferences.provider).toBe('dot')
    expect(store.read().value.progress).toEqual(first.progress)
  })
})
