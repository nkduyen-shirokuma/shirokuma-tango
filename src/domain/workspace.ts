import { z } from 'zod'
import { aiStateSchema } from './aiInboxSchema'
import {
  catalogEntrySchema, learningProgressSchema, personalVocabularySchema, vocabularyEntrySchema,
  vocabularyIdSchema, type CatalogEntry, type VocabularyEntry,
} from './vocabulary'

const id = vocabularyIdSchema
const integer = z.number().int().nonnegative()
const timestamp = z.iso.datetime()
export const goalSchema = integer
export const scheduleSchema = z.strictObject({
  phase: z.enum(['learning', 'review']),
  reviewCount: z.number().int().positive(),
  lapseCount: integer,
  lastReviewedAt: timestamp,
  dueAt: timestamp,
  intervalMinutes: z.number().int().positive(),
  ease: z.number().min(1.3).max(3),
}).refine((value) => value.lapseCount <= value.reviewCount && Date.parse(value.dueAt) >= Date.parse(value.lastReviewedAt),
  'Số lần quên hoặc hạn ôn không hợp lệ.')
export const reviewEventSchema = z.strictObject({
  id, at: timestamp, grade: z.enum(['again', 'hard', 'good', 'easy']), first: z.boolean(),
})
export const workspaceSchema = z.strictObject({
  personal: personalVocabularySchema,
  importedIds: z.array(id),
  overrides: z.record(id, z.strictObject({ base: vocabularyEntrySchema, entry: vocabularyEntrySchema })),
  hidden: z.array(id),
  topics: z.array(catalogEntrySchema.extend({ id: id.refine((value) => value.startsWith('user-topic-')) })),
  progress: learningProgressSchema,
  schedule: z.record(id, scheduleSchema),
  history: z.array(reviewEventSchema),
  ai: aiStateSchema.optional(),
  goals: z.strictObject({ newWords: goalSchema, reviews: goalSchema }),
  preferences: z.strictObject({
    showFurigana: z.boolean(), theme: z.enum(['light', 'dark']), pronunciationSpeed: z.enum(['normal', 'slow']),
  }),
}).superRefine((value, context) => {
  const personalIds = new Set(value.personal.map(({ id }) => id))
  for (const [field, ids] of [
    ['hidden', value.hidden], ['importedIds', value.importedIds], ['topics', value.topics.map(({ id }) => id)],
  ] as const) {
    if (new Set(ids).size !== ids.length) context.addIssue({ code: 'custom', path: [field], message: 'ID bị trùng.' })
  }
  if (value.hidden.some((id) => id.startsWith('user-')) ||
      value.importedIds.some((id) => !personalIds.has(id))) {
    context.addIssue({ code: 'custom', message: 'ID ẩn hoặc ID nhập không hợp lệ.' })
  }
  for (const [id, override] of Object.entries(value.overrides)) {
    if (id !== override.base.id || id !== override.entry.id || id.startsWith('user-')) {
      context.addIssue({ code: 'custom', path: ['overrides', id], message: 'ID bản sửa không khớp.' })
    }
  }
})

export type Workspace = z.infer<typeof workspaceSchema>
export type Schedule = z.infer<typeof scheduleSchema>
export type ReviewEvent = z.infer<typeof reviewEventSchema>
export interface Categories { departments: CatalogEntry[]; topics: CatalogEntry[] }

export function emptyWorkspace(): Workspace {
  return {
    personal: [], importedIds: [], overrides: {}, hidden: [], topics: [], progress: {}, schedule: {}, history: [],
    goals: { newWords: 10, reviews: 30 },
    preferences: { showFurigana: true, theme: 'light', pronunciationSpeed: 'normal' },
  }
}

export function effectiveCategories(standard: Categories, workspace: Workspace): Categories {
  const bundledIds = new Set(standard.topics.map(({ id }) => id))
  return { departments: standard.departments, topics: [...standard.topics, ...workspace.topics.filter(({ id }) => !bundledIds.has(id))] }
}

export function effectiveVocabulary(bundled: VocabularyEntry[], workspace: Workspace, includeHidden = false) {
  const standard = new Map(bundled.map((entry) => [entry.id, entry]))
  for (const { base, entry } of Object.values(workspace.overrides)) {
    const current = standard.get(entry.id)
    if (!current) {
      standard.set(entry.id, entry)
      continue
    }
    const updated: Record<string, unknown> = { ...current }
    for (const key of Object.keys({ ...base, ...entry }) as (keyof VocabularyEntry)[]) {
      if (JSON.stringify(base[key]) === JSON.stringify(entry[key])) continue
      if (entry[key] === undefined) delete updated[key]
      else updated[key] = entry[key]
    }
    const parsed = vocabularyEntrySchema.safeParse(updated)
    standard.set(entry.id, parsed.success ? parsed.data : entry)
  }
  const hidden = new Set(workspace.hidden)
  return [...standard.values(), ...workspace.personal].filter(({ id }) => includeHidden || !hidden.has(id))
}

export function putEntry(workspace: Workspace, bundled: VocabularyEntry[], entry: VocabularyEntry) {
  const parsed = vocabularyEntrySchema.parse(entry)
  const base = bundled.find(({ id }) => id === parsed.id) ?? workspace.overrides[parsed.id]?.base
  if (base) return { ...workspace, overrides: { ...workspace.overrides, [parsed.id]: { base, entry: parsed } } }
  if (!parsed.id.startsWith('user-')) throw new Error('ID từ cá nhân không hợp lệ.')
  return {
    ...workspace,
    personal: workspace.personal.some(({ id }) => id === parsed.id)
      ? workspace.personal.map((item) => item.id === parsed.id ? parsed : item)
      : [...workspace.personal, parsed],
  }
}

export function removePersonalEntry(workspace: Workspace, id: string) {
  if (!workspace.personal.some((entry) => entry.id === id)) return workspace
  const progress = { ...workspace.progress }
  const schedule = { ...workspace.schedule }
  delete progress[id]
  delete schedule[id]
  return {
    ...workspace, progress, schedule, personal: workspace.personal.filter((entry) => entry.id !== id),
    importedIds: workspace.importedIds.filter((imported) => imported !== id),
  }
}

export function setHidden(workspace: Workspace, id: string, hidden: boolean) {
  if (id.startsWith('user-')) throw new Error('Chỉ có thể ẩn từ chuẩn.')
  return { ...workspace, hidden: hidden ? [...new Set([...workspace.hidden, id])] : workspace.hidden.filter((item) => item !== id) }
}

export function removeCustomTopic(workspace: Workspace, id: string) {
  const unlink = (entry: VocabularyEntry) => ({ ...entry, topicIds: entry.topicIds?.filter((topic) => topic !== id) })
  return {
    ...workspace, topics: workspace.topics.filter((topic) => topic.id !== id),
    personal: workspace.personal.map(unlink),
    overrides: Object.fromEntries(Object.entries(workspace.overrides).map(([key, value]) => [key, { ...value, entry: unlink(value.entry) }])),
  }
}

export function uniqueIdSuffix() {
  return Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) => byte.toString(16).padStart(2, '0')).join('')
}

export function newPersonalId(workspace: Workspace) {
  let id: string
  do id = `user-${uniqueIdSuffix()}`
  while (workspace.personal.some((entry) => entry.id === id) ||
    Object.hasOwn(workspace.progress, id) || workspace.history.some((event) => event.id === id))
  return id
}
