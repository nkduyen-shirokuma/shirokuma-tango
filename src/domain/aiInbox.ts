import { z } from 'zod'
import { aiInboxBatchSchema, type AiInboxBatch, type AiInboxRow } from './aiInboxSchema'
import { defaultAiPreferences, type AiPreferences } from './aiPreferences'
import { assertAiSize, assertShareable, hasPrivateText } from './aiPrivacy'
import {
  aiBatchLimit, aiBatchMetadataSchema, aiCorrectionSchema, aiExchangeSchema, vocabularyEntrySchema,
  type AiCorrection, type VocabularyEntry,
} from './vocabulary'
import {
  applyImport, parseJson, previewImport, sameVocabularyIdentity, validateVocabularyReferences, type ImportChoice,
} from './vocabularyTransfer'
import { effectiveVocabulary, putEntry, removePersonalEntry, type Categories, type Workspace } from './workspace'

const intakeSchema = z.strictObject({
  ...aiExchangeSchema.shape,
  entries: z.array(z.unknown()).max(aiBatchLimit),
  corrections: z.array(z.unknown()).max(aiBatchLimit).optional(),
})

export interface InboxCatalog { bundled: VocabularyEntry[]; categories: Categories }
export const getAiState = (workspace: Workspace) => workspace.ai ?? { preferences: defaultAiPreferences, batches: [] }

function issues(error: z.ZodError) {
  return error.issues.slice(0, 50).map(({ path, code, message }) =>
    `${path.join('.') || 'Dữ liệu'} · ${code === 'unrecognized_keys' ? 'Có trường ngoài schema.' : message}`.slice(0, 400))
}

function correctionBefore(entry: VocabularyEntry): VocabularyEntry {
  const { id, term, reading, sinoVietnamese, meaningVi, examples, usageNotes, synonyms, antonyms, departmentIds, topicIds } = entry
  return { id, term, reading, sinoVietnamese, meaningVi, examples, usageNotes, synonyms, antonyms, departmentIds, topicIds }
}

function correctionResult(correction: AiCorrection, target: VocabularyEntry, categories: Categories, entries: VocabularyEntry[]) {
  const merged = vocabularyEntrySchema.parse({ ...target, ...correction.changes })
  const references = validateVocabularyReferences(merged, categories)
  if (references.length) throw new Error(references.join(' · '))
  if (!sameVocabularyIdentity(target, merged) &&
      entries.some((entry) => entry.id !== target.id && sameVocabularyIdentity(entry, merged))) {
    throw new Error('Bản sửa sẽ trùng một mục từ khác.')
  }
  return merged
}

export function stageAiBatch(
  text: string, workspace: Workspace, catalog: InboxCatalog, preferences: AiPreferences, id: string, now: Date,
): AiInboxBatch {
  assertAiSize(text)
  const parsed = intakeSchema.safeParse(parseJson(text))
  if (!parsed.success) throw new Error(issues(parsed.error).join(' · '))
  const { batch, entries, corrections = [], topics = [] } = parsed.data
  if (!entries.length && !corrections.length) throw new Error('Lô cần ít nhất một mục từ hoặc bản sửa.')
  if (entries.length + corrections.length > aiBatchLimit) throw new Error('Một lô tối đa 200 đề xuất.')
  assertShareable([batch, topics])
  const metadata = aiBatchMetadataSchema.parse(batch ?? {
    id, provider: preferences.provider, sourceType: 'topic', createdAt: now.toISOString(),
  })
  const safeEntries = entries.map((entry) => hasPrivateText(entry) ? null : entry)
  const intake = previewImport({ schemaVersion: 1, entries: safeEntries, topics }, workspace, catalog.bundled, catalog.categories)
  if (intake.errors.length) throw new Error(intake.errors.join(' · '))
  const active = effectiveVocabulary(catalog.bundled, workspace, true)
  const categories = { ...catalog.categories, topics: [...catalog.categories.topics, ...intake.topics] }
  const uncertain = new Set(metadata.uncertainIds)
  const rows: AiInboxRow[] = intake.rows.map((item) => ({
    row: item.index, status: 'pending', kind: 'entry',
    duplicate: Boolean(item.existing),
    uncertain: item.entry ? uncertain.has(item.entry.id) || item.entry.reading === null : true,
    issues: safeEntries[item.index] === null
      ? ['Mục rỗng hoặc có dấu hiệu thông tin riêng tư. Hãy nhập lại nội dung đã lược thông tin.']
      : item.errors.map((message) => message.slice(0, 400)).slice(0, 50),
    entry: item.entry,
  }))
  const seenTargets = new Set<string>()
  for (const raw of corrections) {
    const row: AiInboxRow = { row: rows.length, status: 'pending', kind: 'correction', uncertain: true, duplicate: false, issues: [] }
    if (hasPrivateText(raw)) { row.issues = ['Bản sửa có dấu hiệu thông tin riêng tư.']; rows.push(row); continue }
    const result = aiCorrectionSchema.safeParse(raw)
    if (!result.success) { row.issues = issues(result.error); rows.push(row); continue }
    row.correction = result.data
    row.duplicate = seenTargets.has(result.data.targetId)
    seenTargets.add(result.data.targetId)
    const target = active.find((entry) => entry.id === result.data.targetId)
    if (!target) row.issues = ['Không tìm thấy ID cần sửa.']
    else {
      const before = correctionBefore(target)
      if (!hasPrivateText(before)) row.before = before
      else row.issues = ['Mục gốc có dấu hiệu thông tin riêng tư. Có thể sửa trực tiếp trong Thêm từ.']
      try { correctionResult(result.data, target, categories, active) }
      catch (error) { row.issues.push(error instanceof Error ? error.message.slice(0, 400) : 'Bản sửa không hợp lệ.') }
    }
    rows.push(row)
  }
  const invalid = rows.filter(({ issues }) => issues.length > 0).length
  return aiInboxBatchSchema.parse({
    id, metadata, stagedAt: now.toISOString(), rows, topics, created: [], rolledBack: 0,
    validation: { valid: rows.length - invalid, invalid },
  })
}

export function storeAiBatch(workspace: Workspace, batch: AiInboxBatch): Workspace {
  const ai = getAiState(workspace)
  if (ai.batches.some((item) => item.id === batch.id)) throw new Error('ID lô đã tồn tại.')
  return { ...workspace, ai: { ...ai, batches: [batch, ...ai.batches] } }
}

function replaceBatch(workspace: Workspace, batch: AiInboxBatch): Workspace {
  const ai = getAiState(workspace)
  return { ...workspace, ai: { ...ai, batches: ai.batches.map((value) => value.id === batch.id ? batch : value) } }
}

function requireBatch(workspace: Workspace, id: string) {
  const batch = getAiState(workspace).batches.find((batch) => batch.id === id)
  if (!batch) throw new Error('Không tìm thấy lô AI.')
  return batch
}

export function editAiRow(workspace: Workspace, id: string, rowNumber: number, text: string, catalog: InboxCatalog): Workspace {
  const batch = requireBatch(workspace, id)
  const previous = batch.rows.find((row) => row.row === rowNumber && row.status === 'pending')
  if (!previous) throw new Error('Chỉ sửa được dòng đang chờ.')
  assertAiSize(text)
  const input = parseJson(text)
  assertShareable(input)
  const draft = stageAiBatch(JSON.stringify({
    schemaVersion: 1, batch: batch.metadata, topics: batch.topics,
    entries: previous.kind === 'entry' ? [input] : [], corrections: previous.kind === 'correction' ? [input] : [],
  }), workspace, catalog, getAiState(workspace).preferences, id, new Date(batch.stagedAt))
  const edited = draft.rows[0]
  if (edited.issues.length) throw new Error(edited.issues.join(' · '))
  return replaceBatch(workspace, {
    ...batch, rows: batch.rows.map((row) => row.row === rowNumber
      ? { ...edited, row: rowNumber, duplicate: previous.duplicate || edited.duplicate } : row),
  })
}

export function rejectAiRows(workspace: Workspace, id: string, selected: number[], discardAt?: Date) {
  const batch = requireBatch(workspace, id)
  const rows = batch.rows.map((row): AiInboxRow =>
    row.status === 'pending' && (discardAt || selected.includes(row.row))
      ? { ...row, status: 'rejected', entry: undefined, correction: undefined, before: undefined } : row)
  return replaceBatch(workspace, { ...batch, rows, discardedAt: discardAt?.toISOString() ?? batch.discardedAt })
}

export function aiRowConflict(row: AiInboxRow, workspace: Workspace, batch: AiInboxBatch, catalog: InboxCatalog) {
  if (!row.entry) return undefined
  return previewImport({ schemaVersion: 1, entries: [row.entry], topics: batch.topics },
    workspace, catalog.bundled, catalog.categories).rows[0]?.existing
}

export function approveAiRows(
  workspace: Workspace, id: string, selected: number[], choices: Record<number, ImportChoice>,
  catalog: InboxCatalog, now: Date, generateId: (workspace: Workspace) => string,
) {
  const batch = requireBatch(workspace, id)
  let next = workspace
  const approved = new Map<number, string>()
  const created = [...batch.created]
  for (const row of batch.rows.filter((item) => selected.includes(item.row))) {
    if (row.status !== 'pending' || row.issues.length) throw new Error(`Dòng ${row.row + 1} cần chỉnh hoặc đã được xử lý.`)
    if (row.entry) {
      const conflict = aiRowConflict(row, next, batch, catalog)
      const choice = choices[row.row]
      if (conflict && !choice) throw new Error(`Dòng ${row.row + 1} cần chọn cách xử lý mục trùng.`)
      if (choice === 'skip') continue
      const previousIds = new Set(next.personal.map(({ id }) => id))
      const topics = batch.topics.filter((topic) => row.entry?.topicIds?.includes(topic.id))
      next = applyImport({ schemaVersion: 1, entries: [row.entry], topics }, { 0: choice ?? 'distinct' },
        next, catalog.bundled, catalog.categories, generateId)
      const added = next.personal.find(({ id }) => !previousIds.has(id))
      if (added) created.push(added)
      approved.set(row.row, added?.id ?? conflict?.id ?? row.entry.id)
    } else if (row.correction && row.before) {
      const current = effectiveVocabulary(catalog.bundled, next, true)
      const target = current.find(({ id }) => id === row.correction?.targetId)
      if (!target || JSON.stringify(correctionBefore(target)) !== JSON.stringify(correctionBefore(row.before))) {
        throw new Error(`Dòng ${row.row + 1} đã đổi mục gốc. Mở trình sửa và xem lại so sánh trước khi duyệt.`)
      }
      const topics = batch.topics.filter((topic) => row.correction?.changes.topicIds?.includes(topic.id))
      const checked = previewImport({ schemaVersion: 1, entries: [], topics }, next, catalog.bundled, catalog.categories)
      if (checked.errors.length) throw new Error(checked.errors.join(' · '))
      const categories = { ...catalog.categories, topics: [...catalog.categories.topics, ...next.topics, ...checked.topics] }
      next = putEntry({ ...next, topics: [...next.topics, ...checked.topics] },
        catalog.bundled, correctionResult(row.correction, target, categories, current))
      approved.set(row.row, target.id)
    } else throw new Error(`Dòng ${row.row + 1} chưa có dữ liệu hợp lệ.`)
  }
  if (!approved.size) throw new Error('Chưa có dòng nào được duyệt.')
  return replaceBatch(next, {
    ...batch, created, importedAt: batch.importedAt ?? now.toISOString(),
    rows: batch.rows.map((row) => approved.has(row.row)
      ? { ...row, status: 'approved', issues: [], appliedId: approved.get(row.row), entry: undefined, correction: undefined, before: undefined }
      : row),
  })
}

export function removableAiEntries(workspace: Workspace, batch: AiInboxBatch) {
  const reviewed = new Set(workspace.history.map(({ id }) => id))
  return batch.created.filter((entry) => !reviewed.has(entry.id) && !Object.hasOwn(workspace.progress, entry.id) &&
    !Object.hasOwn(workspace.schedule, entry.id) && workspace.importedIds.includes(entry.id) &&
    JSON.stringify(workspace.personal.find(({ id }) => id === entry.id)) === JSON.stringify(entry))
}

export function rollbackAiBatch(workspace: Workspace, id: string) {
  const batch = requireBatch(workspace, id)
  const removable = removableAiEntries(workspace, batch)
  if (!removable.length) throw new Error('Không có mục nhập nguyên vẹn và chưa có tiến độ để gỡ.')
  const ids = new Set(removable.map((entry) => entry.id))
  return replaceBatch(removable.reduce((next, entry) => removePersonalEntry(next, entry.id), workspace), {
    ...batch, created: batch.created.filter((entry) => !ids.has(entry.id)), rolledBack: batch.rolledBack + ids.size,
  })
}
