import { describe, expect, it } from 'vitest'
import type { VocabularyEntry } from './vocabulary'
import { effectiveCategories, effectiveVocabulary, emptyWorkspace, putEntry, removeCustomTopic, removePersonalEntry, setHidden } from './workspace'

const shared: VocabularyEntry = {
  id: 'standard', term: '確認', reading: 'かくにん', sinoVietnamese: 'Xác nhận', meaningVi: 'Kiểm tra',
  topicIds: ['work'],
}
const local = { ...shared, id: 'user-note', term: '記録', reading: 'きろく' }

describe('unified vocabulary', () => {
  it('creates, edits and deletes personal vocabulary with preserved progress on edit', () => {
    const initial = emptyWorkspace()
    const created = putEntry(initial, [shared], local)
    const progress = { [local.id]: { status: 'learning' as const, favorite: true } }
    const updated = putEntry({ ...created, progress }, [shared], { ...local, meaningVi: 'Biên bản' })
    expect(effectiveVocabulary([shared], updated).map(({ id }) => id)).toEqual([shared.id, local.id])
    expect(updated.personal[0].meaningVi).toBe('Biên bản')
    expect(updated.progress).toEqual(progress)
    expect(initial.personal).toEqual([])
    const removed = removePersonalEntry({ ...updated, importedIds: [local.id] }, local.id)
    expect(removed.personal).toEqual([])
    expect(removed.importedIds).toEqual([])
    expect(removed.progress).toEqual({})
  })

  it('rebases local changes by field, retains orphaned overrides and applies hides without mutating standards', () => {
    const updated = putEntry(emptyWorkspace(), [shared], { ...shared, meaningVi: 'Kiểm tra lại' })
    const newBase = { ...shared, usageNotes: 'Dùng trong cuộc họp', meaningVi: 'Xác nhận thông tin' }
    expect(effectiveVocabulary([newBase], updated)).toEqual([{ ...newBase, meaningVi: 'Kiểm tra lại' }])
    expect(effectiveVocabulary([], updated)[0].id).toBe(shared.id)
    const hidden = setHidden(updated, shared.id, true)
    expect(effectiveVocabulary([shared], hidden)).toEqual([])
    expect(effectiveVocabulary([shared], hidden, true)[0].meaningVi).toBe('Kiểm tra lại')
    expect(effectiveVocabulary([shared], setHidden(hidden, shared.id, false))).toHaveLength(1)
    expect(shared.meaningVi).toBe('Kiểm tra')
  })

  it('includes custom topics and unlinks them when deleted', () => {
    const topic = { id: 'user-topic-meeting', nameVi: 'Họp nhóm' }
    const base = { departments: [], topics: [{ id: 'work', nameVi: 'Công việc' }] }
    const withTopic = { ...emptyWorkspace(), topics: [topic] }
    const updated = putEntry(withTopic, [shared], { ...shared, topicIds: [topic.id] })
    const separate = putEntry(updated, [shared], { ...local, topicIds: [topic.id] })
    expect(effectiveCategories(base, separate).topics).toContainEqual(topic)
    expect(effectiveVocabulary([shared], removeCustomTopic(separate, topic.id)).every(({ topicIds }) => topicIds?.length === 0)).toBe(true)
  })
})
