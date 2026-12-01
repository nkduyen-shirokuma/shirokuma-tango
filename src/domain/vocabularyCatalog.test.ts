import { describe, expect, it } from 'vitest'
import { bundledVocabulary, loadBundledVocabulary } from './bundledVocabulary'
import type { VocabularyEntry } from './vocabulary'
import { countVocabularyCategories, filterVocabulary } from './vocabularyCatalog'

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
