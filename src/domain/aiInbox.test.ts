import { describe, expect, it } from 'vitest'
import exampleFile from '../../docs/ai-example.json'
import contractFile from '../../docs/ai-vocabulary.schema.json'
import { aiJsonSchema, generateAiPrompt, makeAiExample } from './aiPrompt'
import { aiTasks, defaultAiPreferences } from './aiPreferences'
import {
  approveAiRows, editAiRow, getAiState, rejectAiRows, removableAiEntries, rollbackAiBatch, stageAiBatch, storeAiBatch,
} from './aiInbox'
import { exportBackup, parseBackup, previewImport } from './vocabularyTransfer'
import { effectiveVocabulary, emptyWorkspace } from './workspace'
import { aiBatchLimit, aiExchangeSchema, type VocabularyEntry } from './vocabulary'
import { recordReview } from './scheduling'

const now = new Date('2026-12-02T09:00:00.000Z')
const base: VocabularyEntry = {
  id: 'record', term: '記録', reading: 'きろく', sinoVietnamese: 'Ký lục', meaningVi: 'Ghi chép',
  departmentIds: ['ems'], topicIds: ['meetings'],
}
const categories = { departments: [{ id: 'ems', nameVi: 'EMS' }], topics: [{ id: 'meetings', nameVi: 'Họp' }] }
const catalog = { bundled: [base], categories }
const item = (id: string, term = '確認事項', reading: string | null = 'かくにんじこう') =>
  ({ id: `user-${id}`, term, reading, sinoVietnamese: null, meaningVi: 'Điểm cần xác nhận' })
const makeId = () => 'user-generated'
const makeBatch = (entries: unknown[], corrections: unknown[] = [], workspace = emptyWorkspace()) =>
  stageAiBatch(JSON.stringify({ schemaVersion: 1, entries, corrections }), workspace, catalog, defaultAiPreferences, 'test-ai', now)

describe('AI contract and prompts', () => {
  it('uses the authoritative JSON Schema and validates the checked-in and generated examples', () => {
    expect(contractFile).toEqual(aiJsonSchema())
    expect(aiExchangeSchema.safeParse(exampleFile).success).toBe(true)
    expect(aiExchangeSchema.safeParse({ schemaVersion: 1, entries: [] }).success).toBe(false)
    for (const task of aiPreferencesSchemaTasks()) {
      const preferences = { ...defaultAiPreferences, task, topic: 'meetings', difficulty: 'basic' as const }
      expect(aiExchangeSchema.safeParse(makeAiExample(preferences, now, base)).success).toBe(true)
      expect(generateAiPrompt({ preferences, categories, topicText: '', source: '', shareAllowed: true, target: base, now }))
        .toContain(aiTasks[task])
    }
  })

  it('requires sharing approval, bounds source size and excludes private fields', () => {
    const options = { preferences: defaultAiPreferences, categories, topicText: '', target: { ...base, personalNotes: 'Ghi chú riêng cho tôi' }, now }
    expect(() => generateAiPrompt({ ...options, source: '', shareAllowed: false })).toThrow(/chia sẻ/)
    expect(() => generateAiPrompt({
      ...options, preferences: { ...defaultAiPreferences, topic: 'user-topic-rieng' },
      categories: { ...categories, topics: [{ id: 'user-topic-rieng', nameVi: 'Chủ đề riêng' }] },
      target: undefined, source: '', shareAllowed: false,
    })).toThrow(/chia sẻ/)
    expect(() => generateAiPrompt({ ...options, source: 'password: secret-test', shareAllowed: true })).toThrow(/riêng tư/)
    expect(() => generateAiPrompt({ ...options, source: 'x'.repeat(12001), shareAllowed: true })).toThrow(/giới hạn/)
    const prompt = generateAiPrompt({ ...options, source: '日本語の文章', shareAllowed: true })
    expect(prompt).toContain('日本語の文章')
    expect(prompt).not.toContain('Ghi chú riêng cho tôi')
    expect(prompt).toContain('Người học là kỹ sư AI')
  })
})

function aiPreferencesSchemaTasks() {
  return Object.keys(aiTasks) as (keyof typeof aiTasks)[]
}

describe('AI inbox transactions', () => {
  it('stages valid and invalid rows separately, without applying anything or keeping private values', () => {
    const workspace = emptyWorkspace()
    const batch = makeBatch([item('valid', '確認事項', null), { ...item('invalid'), topicIds: ['absent'] },
      { ...item('unsafe'), usageNotes: 'password: secret-test' }])
    const staged = storeAiBatch(workspace, batch)
    expect(staged.personal).toEqual([])
    expect(batch.validation).toEqual({ valid: 1, invalid: 2 })
    expect(batch.rows[0].uncertain).toBe(true)
    expect(JSON.stringify(batch)).not.toContain('secret-test')
    expect(() => approveAiRows(staged, batch.id, [0, 2], {}, catalog, now, makeId)).toThrow(/cần chỉnh/)
    expect(staged.personal).toEqual([])
    expect(previewImport(exampleFile, workspace, [base], categories).errors[0]).toMatch(/Hộp chờ/)
    expect(() => makeBatch(Array.from({ length: aiBatchLimit + 1 }, (_, index) => item(String(index))))).toThrow()
    expect(() => stageAiBatch('x'.repeat(1024 * 1024 + 1), workspace, catalog, defaultAiPreferences, 'oversize', now))
      .toThrow(/1 MiB/)
  })

  it('requires explicit duplicate handling and supports editing, rejection and individual approval', () => {
    const batch = makeBatch([{ ...base, id: 'user-duplicate', usageNotes: 'Dùng trong cuộc họp' }, { nope: 1 }, item('drop')])
    let workspace = storeAiBatch(emptyWorkspace(), batch)
    expect(batch.rows[0].duplicate).toBe(true)
    expect(() => approveAiRows(workspace, batch.id, [0], {}, catalog, now, makeId)).toThrow(/mục trùng/)
    workspace = approveAiRows(workspace, batch.id, [0], { 0: 'merge' }, catalog, now, makeId)
    expect(workspace.overrides[base.id].entry.usageNotes).toBe('Dùng trong cuộc họp')
    workspace = editAiRow(workspace, batch.id, 1, JSON.stringify(item('edited')), catalog)
    workspace = approveAiRows(workspace, batch.id, [1], {}, catalog, now, makeId)
    workspace = rejectAiRows(workspace, batch.id, [], now)
    const history = getAiState(workspace).batches[0]
    expect(history.rows.map(({ status }) => status)).toEqual(['approved', 'approved', 'rejected'])
    expect(history.validation).toEqual({ valid: 2, invalid: 1 })
    expect(history.importedAt).toBe(now.toISOString())
    expect(history.discardedAt).toBe(now.toISOString())
    expect(workspace.personal.map(({ id }) => id)).toEqual(['user-edited'])
  })

  it('applies corrections on stable IDs and requires a new review when the base changes', () => {
    const start = recordReview(emptyWorkspace(), base.id, 'good', now)
    const correction = { targetId: base.id, changes: { meaningVi: 'Ghi lại dữ liệu' } }
    const batch = makeBatch([item('new')], [correction], start)
    const staged = storeAiBatch(start, batch)
    expect(batch.rows[1].before?.meaningVi).toBe(base.meaningVi)
    expect(() => approveAiRows(staged, batch.id, [1], {}, {
      ...catalog, bundled: [{ ...base, meaningVi: 'Nghĩa đổi ở bản chuẩn' }],
    }, now, makeId)).toThrow(/đổi mục gốc/)
    const next = approveAiRows(staged, batch.id, [0, 1], {}, catalog, now, makeId)
    expect(effectiveVocabulary([base], next)[0]).toMatchObject({ id: base.id, meaningVi: 'Ghi lại dữ liệu' })
    expect(next.history).toEqual(start.history)
    expect(next.progress).toEqual(start.progress)
    expect(next.schedule).toEqual(start.schedule)
    expect(next.personal[0].id).toBe('user-new')
  })

  it('round-trips pending entries, AI preferences and correction provenance with v2 backups', () => {
    const batch = makeBatch([item('one'), item('two', '設定', 'せってい')], [{ targetId: base.id, changes: { reading: 'きろく' } }])
    let workspace = storeAiBatch(emptyWorkspace(), batch)
    workspace = approveAiRows(workspace, batch.id, [0, 2], {}, catalog, now, makeId)
    expect(parseBackup(JSON.parse(JSON.stringify(exportBackup(workspace, now))))).toEqual(workspace)
    expect(parseBackup(exportBackup(emptyWorkspace(), now)).ai).toBeUndefined()
  })

  it('rolls back untouched imports and leaves cards with learning history intact', () => {
    const batch = makeBatch([item('one'), item('two', '設定', 'せってい')])
    const staged = storeAiBatch(emptyWorkspace(), batch)
    let workspace = approveAiRows(staged, batch.id, [0, 1], {}, catalog, now, makeId)
    workspace = recordReview(workspace, 'user-one', 'good', now)
    expect(removableAiEntries(workspace, getAiState(workspace).batches[0]).map(({ id }) => id)).toEqual(['user-two'])
    const rolled = rollbackAiBatch(workspace, batch.id)
    expect(rolled.personal.map(({ id }) => id)).toEqual(['user-one'])
    expect(rolled.history).toEqual(workspace.history)
    expect(getAiState(rolled).batches[0].rolledBack).toBe(1)
    expect(() => rollbackAiBatch(rolled, batch.id)).toThrow(/tiến độ/)
  })
})
