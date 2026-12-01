import { z } from 'zod'

export const schemaVersion = 1

const text = z.string().trim().min(1)
const id = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
const isPersonalId = (value: string) => value.startsWith('user-')
const reading = text.regex(/^(?=.*\p{Script=Hiragana})[\p{Script=Hiragana}\u3099\u309aー・、。！？ \u3000]+$/u, 'Cách đọc phải bằng hiragana.')
const reviewStatusSchema = z.enum(['new', 'learning', 'mastered'])

function uniqueIds<Input>(items: Input[], keyOf: (item: Input) => string) {
  const seen = new Set<string>()
  return items.flatMap((item, index) => {
    const key = keyOf(item)
    if (seen.has(key)) return [index]
    seen.add(key)
    return []
  })
}

const idList = z.array(id).refine((items) => new Set(items).size === items.length, 'ID tham chiếu bị trùng.')

export const vocabularyEntrySchema = z.strictObject({
  id,
  term: text.regex(/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u, 'Cần có chữ tiếng Nhật.'),
  reading: reading.nullable(),
  sinoVietnamese: text.nullable(),
  meaningVi: text,
  additionalMeaningsVi: z.array(text).optional(),
  partOfSpeech: text.optional(),
  examples: z.array(z.strictObject({ ja: text, vi: text })).optional(),
  synonyms: z.array(text).optional(),
  antonyms: z.array(text).optional(),
  usageNotes: text.optional(),
  departmentIds: idList.optional(),
  topicIds: idList.optional(),
  tags: z.array(text).optional(),
  difficulty: z.enum(['basic', 'intermediate', 'advanced']).optional(),
  priority: z.enum(['low', 'normal', 'high']).optional(),
  sourceRefs: z.array(z.strictObject({
    kind: z.enum(['sample', 'public', 'personal']),
    label: text,
    locator: text.optional(),
  })).optional(),
}).refine(({ term, sinoVietnamese }) => sinoVietnamese === null || /\p{Script=Han}/u.test(term), {
  path: ['sinoVietnamese'],
  message: 'Từ không có chữ Hán phải để âm Hán Việt là null.',
})

export type VocabularyEntry = z.infer<typeof vocabularyEntrySchema>
export type ReviewStatus = z.infer<typeof reviewStatusSchema>

/** Dữ liệu trình bày kết hợp mục từ với trạng thái cá nhân khi có. */
export type VocabularyLearningRecord = VocabularyEntry & { reviewStatus?: ReviewStatus }

const catalogEntrySchema = z.strictObject({ id, nameVi: text, nameJa: text.optional() })
export type CatalogEntry = z.infer<typeof catalogEntrySchema>

export const catalogSchema = z.strictObject({
  schemaVersion: z.literal(schemaVersion),
  departments: z.array(catalogEntrySchema),
  topics: z.array(catalogEntrySchema),
}).superRefine((catalog, context) => {
  for (const group of ['departments', 'topics'] as const) {
    for (const index of uniqueIds(catalog[group], (entry) => entry.id)) {
      context.addIssue({ code: 'custom', path: [group, index, 'id'], message: 'ID danh mục bị trùng.' })
    }
  }
})

function entriesSchema(personal: boolean) {
  return z.array(vocabularyEntrySchema).superRefine((entries, context) => {
    for (const index of uniqueIds(entries, (entry) => entry.id)) {
      context.addIssue({ code: 'custom', path: [index, 'id'], message: 'ID từ vựng bị trùng.' })
    }

    entries.forEach((entry, index) => {
      if (personal !== isPersonalId(entry.id)) {
        context.addIssue({
          code: 'custom',
          path: [index, 'id'],
          message: personal ? 'ID từ cá nhân phải bắt đầu bằng user-.' : 'ID chuẩn dành tiền tố user- cho từ cá nhân.',
        })
      }
    })
  })
}

export const personalVocabularySchema = entriesSchema(true)

export const vocabularyDatasetSchema = z.strictObject({
  schemaVersion: z.literal(schemaVersion),
  entries: entriesSchema(false),
})

export const bundledVocabularySchema = z.strictObject({
  vocabulary: vocabularyDatasetSchema,
  categories: catalogSchema,
}).superRefine(({ vocabulary, categories }, context) => {
  const departmentIds = new Set(categories.departments.map(({ id }) => id))
  const topicIds = new Set(categories.topics.map(({ id }) => id))

  vocabulary.entries.forEach((entry, index) => {
    for (const [field, allowed] of [['departmentIds', departmentIds], ['topicIds', topicIds]] as const) {
      entry[field]?.forEach((reference, referenceIndex) => {
        if (!allowed.has(reference)) {
          context.addIssue({
            code: 'custom',
            path: ['vocabulary', 'entries', index, field, referenceIndex],
            message: 'ID tham chiếu không có trong danh mục tương ứng.',
          })
        }
      })
    }

    entry.sourceRefs?.forEach((source, sourceIndex) => {
      if (source.kind === 'personal') {
        context.addIssue({
          code: 'custom',
          path: ['vocabulary', 'entries', index, 'sourceRefs', sourceIndex, 'kind'],
          message: 'Nguồn cá nhân chỉ dùng trong dữ liệu cục bộ.',
        })
      }
    })
  })
})

export const learningProgressSchema = z.record(id, z.strictObject({
  status: reviewStatusSchema,
  favorite: z.boolean().optional(),
  reviewedAt: z.iso.datetime().optional(),
}))

export type LearningProgress = z.infer<typeof learningProgressSchema>
