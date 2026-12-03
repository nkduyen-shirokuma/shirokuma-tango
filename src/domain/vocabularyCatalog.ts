import { normalizeVocabularySearch } from './vocabularyIdentity'
export { normalizeVocabularySearch } from './vocabularyIdentity'
import { getLearningStatus } from './learning'
import type { LearningProgress, VocabularyEntry } from './vocabulary'

export function filterVocabulary(entries: VocabularyEntry[], department: string, topic: string) {
  return entries.filter((entry) =>
    (!department || entry.departmentIds?.includes(department)) &&
    (!topic || entry.topicIds?.includes(topic)),
  )
}

export function countVocabularyCategories(entries: VocabularyEntry[]) {
  const departments = new Map<string, number>()
  const topics = new Map<string, number>()

  for (const entry of entries) {
    for (const id of entry.departmentIds ?? []) departments.set(id, (departments.get(id) ?? 0) + 1)
    for (const id of entry.topicIds ?? []) topics.set(id, (topics.get(id) ?? 0) + 1)
  }

  return { departments, topics }
}

export interface LearningFilters {
  department: string
  topic: string
  query?: string
  difficulty?: string
  priority?: string
  status?: string
  favorites?: boolean
}

export function searchVocabulary(entries: VocabularyEntry[], filters: LearningFilters, progress: LearningProgress) {
  const queries = normalizeVocabularySearch(filters.query ?? '').split(' ').filter(Boolean)
  return filterVocabulary(entries, filters.department, filters.topic).filter((entry) => {
    if (filters.difficulty && entry.difficulty !== filters.difficulty) return false
    if (filters.priority && entry.priority !== filters.priority) return false
    if (filters.status && getLearningStatus(progress, entry.id) !== filters.status) return false
    if (filters.favorites && !progress[entry.id]?.favorite) return false
    if (queries.length === 0) return true
    const fields = [entry.term, entry.reading, entry.sinoVietnamese, entry.meaningVi, ...(entry.additionalMeaningsVi ?? [])]
      .map((field) => normalizeVocabularySearch(field ?? ''))
    return queries.every((query) => fields.some((field) => field.includes(query)))
  })
}
