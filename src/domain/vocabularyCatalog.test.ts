import { describe, expect, it } from 'vitest'
import { bundledVocabulary, loadBundledVocabulary } from './bundledVocabulary'
import type { VocabularyEntry } from './vocabulary'
import { countVocabularyCategories, filterVocabulary, normalizeVocabularySearch, searchVocabulary } from './vocabularyCatalog'

const multiCategory: VocabularyEntry = {
  id: 'test-entry',
  term: '確認',
  reading: 'かくにん',
  sinoVietnamese: 'Xác nhận',
  meaningVi: 'Kiểm tra lại',
  departmentIds: ['ems', 'om'],
  topicIds: ['business', 'meetings'],
}
const uncategorized: VocabularyEntry = {
  id: 'test-plain',
  term: 'メモ',
  reading: 'めも',
  sinoVietnamese: null,
  meaningVi: 'Ghi chú',
}

describe('vocabulary catalog', () => {
  it('counts a term in each associated department and topic and filters by their intersection', () => {
    const entries = [multiCategory, uncategorized]
    const counts = countVocabularyCategories(entries)
    expect([...counts.departments]).toEqual([['ems', 1], ['om', 1]])
    expect([...counts.topics]).toEqual([['business', 1], ['meetings', 1]])
    expect(filterVocabulary(entries, '', '')).toEqual(entries)
    expect(filterVocabulary(entries, 'om', 'meetings')).toEqual([multiCategory])
    expect(filterVocabulary(entries, 'ems', 'training')).toEqual([])
    expect(filterVocabulary(entries, '', 'meetings')).toEqual([multiCategory])
  })

  it('has published vocabulary in each of the nine departments', () => {
    const { status, vocabulary, categories } = bundledVocabulary
    const counts = countVocabularyCategories(vocabulary.entries)
    expect(status).toBe('ok')
    expect(categories.departments).toHaveLength(9)
    expect(categories.departments.every(({ id }) => (counts.departments.get(id) ?? 0) > 0)).toBe(true)
    expect(vocabulary.entries.map(({ id }) => id)).toEqual(expect.arrayContaining([
      'taiou-handle', 'kakunin-confirm', 'kyouyuu-share', 'meeting-work',
    ]))
  })

  it('accepts a valid empty dataset and keeps the catalog when vocabulary is invalid', () => {
    const { categories } = bundledVocabulary
    const empty = { schemaVersion: 1, entries: [] }
    expect(loadBundledVocabulary(empty, categories)).toEqual({ status: 'ok', vocabulary: empty, categories })
    const invalid = { ...empty, entries: [{ ...multiCategory, departmentIds: ['unknown'] }] }
    expect(loadBundledVocabulary(invalid, categories)).toEqual({ status: 'invalid', vocabulary: empty, categories })
    expect(loadBundledVocabulary(empty, null)).toEqual({
      status: 'invalid',
      vocabulary: empty,
      categories: { schemaVersion: 1, departments: [], topics: [] },
    })
  })
})

describe('learning search', () => {
  it('normalizes Vietnamese accents, đ, width and kana without stripping Japanese voice marks', () => {
    expect(normalizeVocabularySearch('  ĐỐI  ỨNG  ')).toBe('doi ung')
    expect(normalizeVocabularySearch('ＡＩ ヒラガナ ｶﾞ')).toBe('ai ひらがな が')
    expect(normalizeVocabularySearch('が')).not.toBe(normalizeVocabularySearch('か'))
  })

  it('searches across the four fields and combines every active filter', () => {
    const entry = { ...multiCategory, term: '対応', reading: 'たいおう', sinoVietnamese: 'Đối ứng',
      meaningVi: 'Xử lý yêu cầu', difficulty: 'basic', priority: 'high' } as const
    const entries = [entry, uncategorized]
    const filters = { department: 'om', topic: 'business', difficulty: 'basic', priority: 'high',
      status: 'learning', favorites: true, query: '対応 たいおう doi ung XU LY' }
    const saved = { [entry.id]: { status: 'learning', favorite: true } } as const
    expect(searchVocabulary(entries, filters, saved)).toEqual([entry])
    expect(searchVocabulary(entries, { ...filters, priority: 'low' }, saved)).toEqual([])
    expect(searchVocabulary(entries, { ...filters, status: 'new' }, {})).toEqual([])
    expect(searchVocabulary(entries, { department: '', topic: '', query: 'メモ', status: 'new' }, saved))
      .toEqual([uncategorized])
  })
})
