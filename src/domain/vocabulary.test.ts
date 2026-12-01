import { describe, expect, it } from 'vitest'
import categories from '../../data/categories.json'
import vocabulary from '../../data/vocabulary.json'
import {
  bundledVocabularySchema,
  personalVocabularySchema,
  vocabularyEntrySchema,
} from './vocabulary'

describe('vocabulary schema', () => {
  it('accepts a valid versioned sample with all nine departments and multi-department vocabulary', () => {
    const parsed = bundledVocabularySchema.parse({ vocabulary, categories })
    expect(parsed.categories.departments.map(({ id }) => id)).toEqual([
      'ems', 'fudosan', 'kobai', 'koji', 'om', 'ppa', 'pps', 'sekkei', 'shinsei',
    ])
    expect(parsed.vocabulary.entries.find(({ id }) => id === 'taiou-handle')?.departmentIds).toEqual(expect.arrayContaining(['ems', 'om']))
  })

  it('requires the four fields and allows unknown readings to be null', () => {
    const base = { id: 'kaiwa', term: '会話', meaningVi: 'Hội thoại' }
    expect(vocabularyEntrySchema.safeParse(base).success).toBe(false)
    expect(vocabularyEntrySchema.safeParse({ ...base, reading: null, sinoVietnamese: null }).success).toBe(true)
    expect(vocabularyEntrySchema.safeParse({ ...base, reading: 'カイワ', sinoVietnamese: null }).success).toBe(false)
  })

  it('rejects invented Sino-Vietnamese readings for kana-only words', () => {
    const base = { id: 'meeting', term: 'ミーティング', reading: 'みーてぃんぐ', meaningVi: 'Cuộc họp' }
    expect(vocabularyEntrySchema.safeParse({ ...base, sinoVietnamese: null }).success).toBe(true)
    expect(vocabularyEntrySchema.safeParse({ ...base, sinoVietnamese: 'Hội nghị' }).success).toBe(false)
  })

  it('rejects unsupported versions, duplicate IDs and references to the wrong catalog', () => {
    const invalid = {
      ...vocabulary,
      entries: [vocabulary.entries[0], { ...vocabulary.entries[0], departmentIds: ['meetings'] }],
    }
    const result = bundledVocabularySchema.safeParse({ vocabulary: invalid, categories })
    expect(result.error?.issues.map(({ path }) => path.join('.'))).toEqual(expect.arrayContaining([
      'vocabulary.entries.1.id',
      'vocabulary.entries.1.departmentIds.0',
    ]))
    expect(bundledVocabularySchema.safeParse({ vocabulary: { ...vocabulary, schemaVersion: 99 }, categories }).success).toBe(false)
  })

  it('keeps personal IDs and sources out of the bundled dataset', () => {
    const entry = { ...vocabulary.entries[0], id: 'user-example', sourceRefs: [{ kind: 'personal', label: 'Ghi chú riêng' }] }
    expect(personalVocabularySchema.safeParse([entry]).success).toBe(true)
    expect(personalVocabularySchema.safeParse(vocabulary.entries).success).toBe(false)

    const entries = [{ ...entry, id: 'example' }]
    const result = bundledVocabularySchema.safeParse({ vocabulary: { ...vocabulary, entries }, categories })
    expect(result.error?.issues.map(({ path }) => path.join('.'))).toContain('vocabulary.entries.0.sourceRefs.0.kind')
  })
})
