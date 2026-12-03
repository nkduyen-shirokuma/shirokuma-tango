import { z } from 'zod'
import { normalizeVocabularySearch, vocabularyDuplicateKey, vocabularyFormKey } from './vocabularyIdentity'
import { learningProgressSchema, personalVocabularySchema, vocabularyEntrySchema, vocabularyExchangeHeader, type VocabularyEntry } from './vocabulary'
import {
  effectiveVocabulary, emptyWorkspace, putEntry, workspaceSchema, type Categories, type Workspace,
} from './workspace'

const transferSchema = z.strictObject({
  ...vocabularyExchangeHeader,
  entries: z.array(z.unknown()),
})

export type ImportChoice = 'skip' | 'merge' | 'replace' | 'distinct'
export type ImportRow = {
  index: number
  entry?: VocabularyEntry
  existing?: VocabularyEntry
  errors: string[]
}
export type ImportPreview = {
  rows: ImportRow[]
  errors: string[]
  topics: Workspace['topics']
}

export function parseJson(text: string): unknown {
  try { return JSON.parse(text) }
  catch { throw new Error('JSON không đúng cú pháp.') }
}

function messages(error: z.ZodError) {
  return error.issues.map((issue) => `${issue.path.join('.') || 'Dữ liệu'} · ${issue.code === 'unrecognized_keys' ? 'Có trường ngoài schema.' : issue.message}`)
}

function meaningKey(entry: VocabularyEntry) {
  return normalizeVocabularySearch(entry.meaningVi)
}

export function sameVocabularyIdentity(left: VocabularyEntry, right: VocabularyEntry) {
  return vocabularyDuplicateKey(left) === vocabularyDuplicateKey(right)
}

function findConflict(entry: VocabularyEntry, entries: VocabularyEntry[]) {
  const sameTerm = entries.filter((existing) => vocabularyFormKey(existing) === vocabularyFormKey(entry))
  return entries.find(({ id }) => id === entry.id)
    ?? sameTerm.find((existing) => meaningKey(existing) === meaningKey(entry))
    ?? sameTerm[0]
}

export function validateVocabularyReferences(entry: VocabularyEntry, categories: Categories) {
  return (['departments', 'topics'] as const).flatMap((group) => {
    const allowed = new Set(categories[group].map(({ id }) => id))
    return (group === 'departments' ? entry.departmentIds : entry.topicIds)?.filter((id) => !allowed.has(id))
      .map((id) => `ID ${group === 'departments' ? 'phòng ban' : 'chủ đề'} không tồn tại · ${id}`) ?? []
  })
}

export function previewImport(input: unknown, workspace: Workspace, bundled: VocabularyEntry[], categories: Categories): ImportPreview {
  if (input && typeof input === 'object' && ('batch' in input || 'corrections' in input)) {
    return { rows: [], errors: ['Dùng Hộp chờ AI để xem và duyệt các đề xuất có thông tin lô hoặc bản sửa.'], topics: [] }
  }
  const parsed = transferSchema.safeParse(input)
  if (!parsed.success) return { rows: [], errors: messages(parsed.error), topics: [] }
  const topics: Workspace['topics'] = []
  const errors: string[] = []
  const known = new Map([...categories.topics, ...workspace.topics].map((topic) => [topic.id, topic]))
  for (const topic of parsed.data.topics ?? []) {
    const present = known.get(topic.id)
    if (present) {
      if (present.nameVi !== topic.nameVi || present.nameJa !== topic.nameJa) errors.push(`Chủ đề bị xung đột · ${topic.id}`)
    } else if (!topic.id.startsWith('user-topic-')) errors.push(`ID chủ đề tự tạo phải bắt đầu bằng user-topic- · ${topic.id}`)
    else {
      known.set(topic.id, topic)
      topics.push(topic)
    }
  }
  const candidates = effectiveVocabulary(bundled, workspace, true)
  const rows = parsed.data.entries.map((input, index): ImportRow => {
    const result = vocabularyEntrySchema.safeParse(input)
    if (!result.success) return { index, errors: messages(result.error) }
    const entry = result.data
    const errors = validateVocabularyReferences(entry, { ...categories, topics: [...known.values()] })
    if (errors.length) return { entry, index, errors }
    const existing = findConflict(entry, candidates)
    if (!existing) candidates.push(entry)
    return { entry, existing, index, errors }
  })
  return { rows, errors, topics }
}

function addUnique<T>(left?: T[], right?: T[]): T[] | undefined {
  if (!right?.length) return left
  return [...new Map([...(left ?? []), ...right].map((value) => [JSON.stringify(value), value])).values()]
}

function mergeEntry(existing: VocabularyEntry, entry: VocabularyEntry): VocabularyEntry {
  return {
    ...existing,
    reading: existing.reading ?? entry.reading,
    sinoVietnamese: existing.sinoVietnamese ?? entry.sinoVietnamese,
    additionalMeaningsVi: addUnique(existing.additionalMeaningsVi, [
      ...(entry.additionalMeaningsVi ?? []), ...(meaningKey(existing) !== meaningKey(entry) ? [entry.meaningVi] : []),
    ]),
    partOfSpeech: existing.partOfSpeech ?? entry.partOfSpeech,
    usageNotes: existing.usageNotes ?? entry.usageNotes,
    personalNotes: existing.personalNotes ?? entry.personalNotes,
    difficulty: existing.difficulty ?? entry.difficulty,
    priority: existing.priority ?? entry.priority,
    synonyms: addUnique(existing.synonyms, entry.synonyms),
    antonyms: addUnique(existing.antonyms, entry.antonyms),
    relatedExpressions: addUnique(existing.relatedExpressions, entry.relatedExpressions),
    examples: addUnique(existing.examples, entry.examples),
    departmentIds: addUnique(existing.departmentIds, entry.departmentIds),
    topicIds: addUnique(existing.topicIds, entry.topicIds),
    tags: addUnique(existing.tags, entry.tags),
    sourceRefs: addUnique(existing.sourceRefs, entry.sourceRefs),
  }
}

export function applyImport(
  input: unknown, choices: Record<number, ImportChoice>, workspace: Workspace,
  bundled: VocabularyEntry[], categories: Categories, generateId: (workspace: Workspace) => string,
) {
  const checked = previewImport(input, workspace, bundled, categories)
  if (checked.errors.length || checked.rows.some(({ errors }) => errors.length)) throw new Error('Có mục nhập không hợp lệ.')
  let next = { ...workspace, topics: [...workspace.topics, ...checked.topics] }
  const targets = new Map<string, string>()
  for (const row of checked.rows) {
    if (!row.entry) continue
    const entry = row.entry
    const candidates = effectiveVocabulary(bundled, next, true)
    const mapped = row.existing && targets.get(row.existing.id)
    const existing = candidates.find(({ id }) => mapped && id === mapped) ?? findConflict(entry, candidates)
    const choice = choices[row.index] ?? (row.existing ? 'skip' : 'distinct')
    if (choice === 'skip') continue
    if (choice === 'merge' || choice === 'replace') {
      if (!existing) throw new Error(`Dòng ${row.index + 1} cần mục đích để hợp nhất hoặc thay thế.`)
      if (choice === 'replace' && !next.personal.some(({ id }) => id === existing.id)) {
        throw new Error('Chỉ được thay thế từ cá nhân.')
      }
      if (choice === 'replace' && candidates.some((candidate) => candidate.id !== existing.id && sameVocabularyIdentity(candidate, entry))) {
        throw new Error(`Dòng ${row.index + 1} sẽ trùng với một mục khác.`)
      }
      next = putEntry(next, bundled, choice === 'merge' ? mergeEntry(existing, entry) : { ...entry, id: existing.id })
      targets.set(entry.id, existing.id)
      continue
    }
    if (candidates.some((candidate) => sameVocabularyIdentity(candidate, entry))) {
      throw new Error(`Dòng ${row.index + 1} trùng chữ, cách đọc và nghĩa. Hãy bỏ qua hoặc hợp nhất.`)
    }
    const id = entry.id.startsWith('user-') && !candidates.some((item) => item.id === entry.id) &&
      !Object.hasOwn(next.progress, entry.id) && !next.history.some((event) => event.id === entry.id)
      ? entry.id : generateId(next)
    next = putEntry(next, bundled, { ...entry, id })
    next = { ...next, importedIds: [...next.importedIds, id] }
    targets.set(entry.id, id)
  }
  return workspaceSchema.parse(next)
}

export function exportVocabulary(entries: VocabularyEntry[], topics: Categories['topics']) {
  const used = new Set(entries.flatMap(({ topicIds }) => topicIds ?? []))
  return { schemaVersion: 1, entries, topics: topics.filter(({ id }) => id.startsWith('user-topic-') && used.has(id)) }
}

const backupSchema = z.strictObject({
  kind: z.literal('shirokuma-tango-backup'),
  schemaVersion: z.literal(2),
  bundledSchemaVersion: z.literal(1),
  exportedAt: z.iso.datetime(),
  data: workspaceSchema,
})
const legacyBackupSchema = z.strictObject({
  kind: z.literal('shirokuma-tango-backup'),
  schemaVersion: z.literal(1),
  personalVocabulary: personalVocabularySchema,
  learningProgress: learningProgressSchema,
  preferences: z.strictObject({ showFurigana: z.boolean(), theme: z.enum(['light', 'dark']) }),
})

export function exportBackup(data: Workspace, now: Date) {
  return backupSchema.parse({
    kind: 'shirokuma-tango-backup', schemaVersion: 2, bundledSchemaVersion: 1, exportedAt: now.toISOString(), data,
  })
}

export function parseBackup(input: unknown): Workspace {
  const result = backupSchema.safeParse(input)
  if (result.success) return result.data.data
  const legacy = legacyBackupSchema.safeParse(input)
  if (legacy.success) return {
    ...emptyWorkspace(), personal: legacy.data.personalVocabulary, progress: legacy.data.learningProgress,
    preferences: { ...legacy.data.preferences, pronunciationSpeed: 'normal' },
  }
  throw new Error(messages(result.error).join('\n'))
}
