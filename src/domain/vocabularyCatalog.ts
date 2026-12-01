import type { VocabularyEntry } from './vocabulary'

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
