import type { LearningProgress, ReviewStatus, VocabularyEntry } from './vocabulary'

export const learningStatuses = [
  { value: 'new', label: 'Mới' },
  { value: 'learning', label: 'Đang học' },
  { value: 'mastered', label: 'Đã thuộc' },
] as const

export const grades = [
  { value: 'again', label: 'Học lại', key: '1', status: 'new' },
  { value: 'hard', label: 'Khó', key: '2', status: 'learning' },
  { value: 'good', label: 'Tốt', key: '3', status: 'learning' },
  { value: 'easy', label: 'Dễ', key: '4', status: 'mastered' },
] as const satisfies readonly { value: string; label: string; key: string; status: ReviewStatus }[]

export type Grade = typeof grades[number]['value']

export function getLearningStatus(progress: LearningProgress, id: string): ReviewStatus {
  return progress[id]?.status ?? 'new'
}

export function summarizeLearning(entries: VocabularyEntry[], progress: LearningProgress) {
  const totals = { new: 0, learning: 0, mastered: 0 }
  for (const { id } of entries) totals[getLearningStatus(progress, id)]++
  return totals
}
