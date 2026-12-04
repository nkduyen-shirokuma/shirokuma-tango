import { describe, expect, it } from 'vitest'
import { applyImport, exportBackup, exportVocabulary, parseBackup, parseJson, previewImport } from './vocabularyTransfer'
import { emptyWorkspace, putEntry } from './workspace'
import { recordReview } from './scheduling'
import type { VocabularyEntry } from './vocabulary'

const standard: VocabularyEntry = {
  id: 'note', term: 'メモ', reading: 'めも', sinoVietnamese: null, meaningVi: 'Ghi chú',
}
const personal = { ...standard, id: 'user-review', term: '確認', reading: 'かくにん', meaningVi: 'Xác nhận' }
const categories = { departments: [{ id: 'ems', nameVi: 'EMS' }], topics: [] }
const createId = () => 'user-generated'
const payload = (entries: unknown[]) => ({ schemaVersion: 1, entries })
const now = new Date('2026-12-02T03:00:00.000Z')

describe('vocabulary transfer', () => {
  it('rejects invalid shape, unknown categories and malformed JSON without partial changes', () => {
    const workspace = emptyWorkspace()
    expect(() => parseJson('{')).toThrow(/cú pháp/)
    expect(previewImport({ schemaVersion: 99 }, workspace, [], categories).errors.length).toBeGreaterThan(0)
    const input = payload([personal, { ...standard, id: 'new', departmentIds: ['unknown'] }, {}])
    expect(previewImport(input, workspace, [], categories).rows.map(({ errors }) => errors.length > 0))
      .toEqual([false, true, true])
    expect(() => applyImport(input, {}, workspace, [], categories, createId)).toThrow(/không hợp lệ/)
    expect(workspace.personal).toEqual([])
  })

  it('detects duplicates by stable ID, normalized Japanese/meaning and within the same file', () => {
    const edited = { ...standard, term: 'ﾒﾓ', id: 'user-same', meaningVi: 'ghi chu' }
    const rows = previewImport(payload([edited, { ...standard, term: '確認' }, personal, { ...personal, id: 'user-copy' }]),
      emptyWorkspace(), [standard], categories).rows
    expect(rows.map(({ existing }) => existing?.id)).toEqual(['note', 'note', undefined, 'user-review'])
  })

  it('skips, merges into a local correction, replaces personal entries and keeps a distinct meaning', () => {
    const workspace = {
      ...putEntry(emptyWorkspace(), [standard], personal),
      progress: { [personal.id]: { status: 'mastered' as const, favorite: true } },
    }
    const same = { ...standard, id: 'user-same', usageNotes: 'Dùng trong cuộc họp' }
    expect(applyImport(payload([same]), {}, workspace, [standard], categories, createId).overrides).toEqual({})
    const merged = applyImport(payload([same]), { 0: 'merge' }, workspace, [standard], categories, createId)
    expect(merged.overrides.note.entry.usageNotes).toBe(same.usageNotes)
    expect(standard.usageNotes).toBeUndefined()
    expect(() => applyImport(payload([same]), { 0: 'replace' }, workspace, [standard], categories, createId)).toThrow(/cá nhân/)
    const replaced = applyImport(payload([{ ...personal, meaningVi: 'Kiểm tra lại' }]), { 0: 'replace' },
      workspace, [standard], categories, createId)
    expect(replaced.personal[0].id).toBe(personal.id)
    expect(replaced.progress).toEqual(workspace.progress)
    const distinct = applyImport(payload([{ ...standard, meaningVi: 'Bản ghi nhớ' }]), { 0: 'distinct' },
      workspace, [standard], categories, createId)
    expect(distinct.personal.at(-1)).toMatchObject({ id: 'user-generated', meaningVi: 'Bản ghi nhớ' })
    expect(() => applyImport(payload([same]), { 0: 'distinct' }, workspace, [standard], categories, createId)).toThrow(/trùng/)
  })

  it('round-trips vocabulary and referenced custom topics through JSON', () => {
    const topic = { id: 'user-topic-japanese', nameVi: 'Tiếng Nhật' }
    const input = exportVocabulary([{ ...personal, topicIds: [topic.id] }], [topic])
    const restored = applyImport(parseJson(JSON.stringify(input)), {}, emptyWorkspace(), [], categories, createId)
    expect(restored.personal).toEqual(input.entries)
    expect(restored.topics).toEqual([topic])
    expect(restored.importedIds).toEqual([personal.id])
  })

  it('validates full backups, round-trips local state and migrates v1 backups', () => {
    const saved = putEntry(putEntry(emptyWorkspace(), [standard], personal), [standard], { ...standard, usageNotes: 'Ghi chú học' })
    const workspace = { ...recordReview(saved, personal.id, 'good', now), hidden: [standard.id],
      importedIds: [personal.id], goals: { newWords: 5, reviews: 40 },
      preferences: { showFurigana: false, theme: 'dark' as const, pronunciationSpeed: 'slow' as const } }
    const data = exportBackup(workspace, now)
    expect(parseBackup(parseJson(JSON.stringify(data)))).toEqual(workspace)
    expect(() => parseBackup({ ...data, schemaVersion: 99 })).toThrow()
    expect(() => parseBackup({ ...data, data: { ...workspace, importedIds: ['wrong-id'] } })).toThrow()
    expect(parseBackup({ kind: data.kind, schemaVersion: 1, personalVocabulary: [personal],
      learningProgress: { [personal.id]: { status: 'mastered' } }, preferences: { theme: 'dark', showFurigana: false } }))
      .toMatchObject({ personal: [personal], progress: { [personal.id]: { status: 'mastered' } },
        preferences: { showFurigana: false, theme: 'dark', pronunciationSpeed: 'normal' } })
  })
})
