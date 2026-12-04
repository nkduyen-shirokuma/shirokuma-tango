import { z } from 'zod'

export const schemaVersion = 1

const text = z.string().trim().min(1)
export const vocabularyIdSchema = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
const id = vocabularyIdSchema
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

const vocabularyFieldsSchema = z.strictObject({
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
  relatedExpressions: z.array(text).optional(),
  usageNotes: text.optional(),
  personalNotes: text.optional(),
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
})

export const vocabularyEntrySchema = vocabularyFieldsSchema.refine(({ term, sinoVietnamese }) => sinoVietnamese === null || /\p{Script=Han}/u.test(term), {
  path: ['sinoVietnamese'],
  message: 'Từ không có chữ Hán phải để âm Hán Việt là null.',
})

export type VocabularyEntry = z.infer<typeof vocabularyEntrySchema>
export type ReviewStatus = z.infer<typeof reviewStatusSchema>

/** Dữ liệu trình bày kết hợp mục từ với trạng thái cá nhân khi có. */
export type VocabularyLearningRecord = VocabularyEntry & { reviewStatus?: ReviewStatus }

export const catalogEntrySchema = z.strictObject({ id, nameVi: text, nameJa: text.optional() })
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

    if (entry.personalNotes) {
      context.addIssue({ code: 'custom', path: ['vocabulary', 'entries', index, 'personalNotes'],
        message: 'Ghi chú cá nhân chỉ dùng cục bộ.' })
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


export const aiBatchLimit = 200
export const vocabularyProviders = ['chatgpt', 'claude', 'dot', 'codex', 'other'] as const
export const aiProviderSchema = z.enum(vocabularyProviders)
export const aiBatchMetadataSchema = z.strictObject({
  id, createdAt: z.iso.datetime(), provider: aiProviderSchema,
  sourceType: z.enum(['public', 'authorized', 'synthetic', 'topic']),
  sourceDescription: text.max(240).optional(),
  uncertainIds: z.array(id).max(aiBatchLimit).optional(),
})
const correctionFields = vocabularyFieldsSchema.pick({
  term: true, reading: true, sinoVietnamese: true, meaningVi: true, examples: true, usageNotes: true,
  synonyms: true, antonyms: true, departmentIds: true, topicIds: true,
}).partial()
export const aiCorrectionSchema = z.strictObject({
  targetId: id, changes: correctionFields.refine((changes) => Object.keys(changes).length > 0, 'Cần ít nhất một trường sửa.'),
})

export const vocabularyExchangeHeader = {
  schemaVersion: z.literal(schemaVersion),
  topics: z.array(catalogEntrySchema).optional(),
}
export const aiExchangeSchema = z.strictObject({
  ...vocabularyExchangeHeader,
  topics: vocabularyExchangeHeader.topics.unwrap().max(aiBatchLimit).optional(),
  batch: aiBatchMetadataSchema.optional(),
  entries: z.array(vocabularyEntrySchema).max(aiBatchLimit),
  corrections: z.array(aiCorrectionSchema).max(aiBatchLimit).optional(),
}).superRefine(({ entries, corrections }, context) => {
  const total = entries.length + (corrections?.length ?? 0)
  if (total < 1 || total > aiBatchLimit) {
    context.addIssue({ code: 'custom', message: `Một lô cần từ 1 đến ${aiBatchLimit} đề xuất.` })
  }
})

export type AiProvider = z.infer<typeof aiProviderSchema>
export type AiCorrection = z.infer<typeof aiCorrectionSchema>
export type AiBatchMetadata = z.infer<typeof aiBatchMetadataSchema>

export const aiJsonSchema = () => z.toJSONSchema(aiExchangeSchema, { io: 'input', target: 'draft-2020-12' })
