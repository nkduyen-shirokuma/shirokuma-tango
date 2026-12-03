import { z } from 'zod'
import {
  aiBatchLimit, aiBatchMetadataSchema, aiCorrectionSchema, catalogEntrySchema, vocabularyEntrySchema, vocabularyIdSchema,
} from './vocabulary'
import { hasPrivateText } from './aiPrivacy'
import { aiPreferencesSchema } from './aiPreferences'

const id = vocabularyIdSchema
const date = z.iso.datetime()
const rowSchema = z.strictObject({
  row: z.number().int().nonnegative(),
  status: z.enum(['pending', 'approved', 'rejected']),
  kind: z.enum(['entry', 'correction']),
  uncertain: z.boolean(),
  duplicate: z.boolean(),
  issues: z.array(z.string().max(400)).max(50),
  entry: vocabularyEntrySchema.optional(),
  correction: aiCorrectionSchema.optional(),
  before: vocabularyEntrySchema.optional(),
  appliedId: id.optional(),
}).refine(({ kind, status, entry, correction, before, appliedId }) => {
  if (status !== 'pending') return !entry && !correction && !before && (status === 'approved') === Boolean(appliedId)
  if (appliedId) return false
  return kind === 'entry' ? !correction && !before : !entry && (!before || before.id === correction?.targetId)
}, 'Trạng thái dòng AI không khớp nội dung.')

export const aiInboxBatchSchema = z.strictObject({
  id, metadata: aiBatchMetadataSchema,
  stagedAt: date,
  importedAt: date.optional(),
  discardedAt: date.optional(),
  topics: z.array(catalogEntrySchema).max(aiBatchLimit),
  rows: z.array(rowSchema).max(aiBatchLimit),
  created: z.array(vocabularyEntrySchema.refine(({ id }) => id.startsWith('user-'))).max(aiBatchLimit),
  rolledBack: z.number().int().nonnegative(),
  validation: z.strictObject({ valid: z.number().int().nonnegative(), invalid: z.number().int().nonnegative() }),
}).refine(({ rows, validation }) => validation.valid + validation.invalid === rows.length && rows.every(({ row }, index) => row === index), 'Chỉ số dòng AI không hợp lệ.')

export const aiStateSchema = z.strictObject({
  preferences: aiPreferencesSchema,
  batches: z.array(aiInboxBatchSchema).refine((rows) => new Set(rows.map(({ id }) => id)).size === rows.length, 'ID lô AI bị trùng.'),
}).refine((value) => !hasPrivateText(value), 'Hộp chờ AI có dấu hiệu dữ liệu riêng tư.')

export type AiInboxBatch = z.infer<typeof aiInboxBatchSchema>
export type AiInboxRow = z.infer<typeof rowSchema>
