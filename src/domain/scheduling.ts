import type { Grade } from './learning'
import { searchVocabulary, type LearningFilters } from './vocabularyCatalog'
import type { VocabularyEntry } from './vocabulary'
import type { Schedule, Workspace } from './workspace'

const day = 1440
const minute = 60_000

export function localDay(date: Date) {
  return [date.getFullYear(), date.getMonth() + 1, date.getDate()].map((part, i) =>
    String(part).padStart(i === 0 ? 4 : 2, '0'),
  ).join('-')
}

export function shiftLocalDay(date: Date, days: number) {
  const next = new Date(date)
  next.setDate(next.getDate() + days)
  return next
}

export function hasStudied(workspace: Workspace, id: string) {
  const progress = workspace.progress[id]
  return Boolean(workspace.schedule[id] || progress?.reviewedAt || (progress && progress.status !== 'new'))
}

export function gradeSchedule(previous: Schedule | undefined, grade: Grade, now: Date): Schedule {
  const interval = previous?.phase === 'review' ? previous.intervalMinutes / day : 0
  const easeDelta = { again: -0.2, hard: -0.15, good: 0, easy: 0.15 }
  const ease = Math.round(Math.min(3, Math.max(1.3, (previous?.ease ?? 2.5) + easeDelta[grade])) * 100) / 100
  const relearning = grade === 'again' || (grade === 'hard' && !interval)
  const calculatedDays = grade === 'hard' ? Math.max(1, Math.ceil(interval * 1.2))
    : grade === 'good' ? Math.max(1, Math.ceil(interval * ease))
    : Math.max(4, Math.ceil(interval * ease * 1.3))
  const days = Math.min(365, calculatedDays)
  const intervalMinutes = relearning ? (grade === 'again' ? 10 : 30) : days * day
  const due = relearning ? new Date(now.getTime() + intervalMinutes * minute) : shiftLocalDay(now, days)
  return {
    phase: relearning ? 'learning' : 'review', reviewCount: (previous?.reviewCount ?? 0) + 1,
    lapseCount: (previous?.lapseCount ?? 0) + Number(grade === 'again' && previous?.phase === 'review'),
    lastReviewedAt: now.toISOString(), dueAt: due.toISOString(), intervalMinutes, ease,
  }
}

export function recordReview(workspace: Workspace, id: string, grade: Grade, now: Date) {
  const schedule = gradeSchedule(workspace.schedule[id], grade, now)
  return {
    ...workspace,
    schedule: { ...workspace.schedule, [id]: schedule },
    progress: { ...workspace.progress, [id]: {
      ...workspace.progress[id],
      status: schedule.phase === 'learning' ? 'learning' as const
        : grade === 'easy' || schedule.intervalMinutes >= 21 * day ? 'mastered' as const : 'learning' as const,
      reviewedAt: schedule.lastReviewedAt,
    } },
    history: [...workspace.history, { id, grade, at: now.toISOString(), first: !hasStudied(workspace, id) }],
  }
}

export function dailyCompleted(workspace: Workspace, now: Date) {
  const today = localDay(now)
  let newWords = 0
  let reviews = 0
  for (const event of workspace.history) {
    if (localDay(new Date(event.at)) !== today) continue
    if (event.first) newWords++
    else reviews++
  }
  return { newWords, reviews }
}

export function dueTime(workspace: Workspace, id: string) {
  const date = workspace.schedule[id]?.dueAt ?? workspace.progress[id]?.reviewedAt
  return date ? Date.parse(date) : Number.NEGATIVE_INFINITY
}

export function dailyQueue(
  entries: VocabularyEntry[], workspace: Workspace, filters: LearningFilters, now: Date, unlimited = false,
) {
  const matches = searchVocabulary(entries, filters, workspace.progress)
  const due: VocabularyEntry[] = []
  const fresh: VocabularyEntry[] = []
  for (const entry of matches) {
    if (!hasStudied(workspace, entry.id)) fresh.push(entry)
    else if (dueTime(workspace, entry.id) <= now.getTime()) due.push(entry)
  }
  due.sort((a, b) => dueTime(workspace, a.id) - dueTime(workspace, b.id))
  if (unlimited) return [...due, ...fresh]
  const completed = dailyCompleted(workspace, now)
  return [
    ...due.slice(0, Math.max(0, workspace.goals.reviews - completed.reviews)),
    ...fresh.slice(0, Math.max(0, workspace.goals.newWords - completed.newWords)),
  ]
}
