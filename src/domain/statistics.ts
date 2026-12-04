import type { VocabularyEntry } from './vocabulary'
import type { Workspace } from './workspace'
import { dailyCompleted, dueTime, hasStudied, localDay, shiftLocalDay } from './scheduling'

export function learningStatistics(entries: VocabularyEntry[], workspace: Workspace, now: Date) {
  const today = localDay(now)
  const days = new Map<string, number>()
  const difficult = new Map<string, number>()
  let recalled = 0
  let attempts = 0
  for (const event of workspace.history) {
    const key = localDay(new Date(event.at))
    days.set(key, (days.get(key) ?? 0) + 1)
    if (event.first) continue
    attempts++
    if (event.grade === 'easy' || event.grade === 'good') recalled++
    else difficult.set(event.id, (difficult.get(event.id) ?? 0) + (event.grade === 'again' ? 2 : 1))
  }
  const totals = { fresh: 0, learning: 0, review: 0, learned: 0, dueToday: 0, overdue: 0 }
  for (const { id } of entries) {
    if (!hasStudied(workspace, id)) { totals.fresh++; continue }
    const phase = workspace.schedule[id]?.phase
    if (phase === 'learning') totals.learning++
    else if (workspace.progress[id]?.status === 'mastered') totals.learned++
    else if (phase === 'review') totals.review++
    else totals.learning++
    const due = dueTime(workspace, id)
    if (!Number.isFinite(due) || localDay(new Date(due)) < today) totals.overdue++
    else if (localDay(new Date(due)) === today) totals.dueToday++
  }
  const daily = Array.from({ length: 7 }, (_, i) => {
    const date = localDay(shiftLocalDay(now, i - 6))
    return { date, count: days.get(date) ?? 0 }
  })
  const monday = shiftLocalDay(now, -((now.getDay() + 6) % 7))
  const weekly = Array.from({ length: 7 }, (_, i) => {
    const start = shiftLocalDay(monday, (i - 6) * 7)
    let count = 0
    for (let offset = 0; offset < 7; offset++) count += days.get(localDay(shiftLocalDay(start, offset))) ?? 0
    return { date: localDay(start), count }
  })
  let streak = 0
  let cursor = days.has(today) ? now : shiftLocalDay(now, -1)
  while (days.has(localDay(cursor))) {
    streak++
    cursor = shiftLocalDay(cursor, -1)
  }
  return {
    ...totals, total: entries.length, daily, weekly, streak,
    completed: dailyCompleted(workspace, now),
    recall: attempts ? Math.round(recalled * 100 / attempts) : null,
    difficult: entries.filter(({ id }) => difficult.has(id))
      .map((entry) => ({ entry, score: difficult.get(entry.id) ?? 0 }))
      .sort((a, b) => b.score - a.score).slice(0, 10),
  }
}
