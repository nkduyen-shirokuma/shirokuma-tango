import { describe, expect, it } from 'vitest'
import { dailyCompleted, dailyQueue, gradeSchedule, localDay, recordReview } from './scheduling'
import { learningStatistics } from './statistics'
import type { VocabularyEntry } from './vocabulary'
import { emptyWorkspace } from './workspace'

const now = new Date(2026, 11, 2, 9)
function word(id: string): VocabularyEntry {
  return { id, term: '確認', reading: 'かくにん', sinoVietnamese: 'Xác nhận', meaningVi: id,
    departmentIds: ['ems'], topicIds: ['work'], difficulty: 'basic', priority: 'high' }
}

describe('spaced repetition and statistics', () => {
  it('uses predictable minute intervals, calendar intervals, ease and lapses', () => {
    const again = gradeSchedule(undefined, 'again', now)
    expect(again).toMatchObject({ phase: 'learning', intervalMinutes: 10, ease: 2.3, lapseCount: 0 })
    expect(Date.parse(again.dueAt) - now.getTime()).toBe(10 * 60_000)
    expect(gradeSchedule(again, 'hard', now).intervalMinutes).toBe(30)
    const good = gradeSchedule(undefined, 'good', now)
    expect(good.intervalMinutes).toBe(1440)
    expect(localDay(new Date(good.dueAt))).toBe('2026-12-03')
    const easy = gradeSchedule(good, 'easy', now)
    expect(easy).toMatchObject({ intervalMinutes: 5760, ease: 2.65, reviewCount: 2, phase: 'review' })
    expect(gradeSchedule(easy, 'again', now)).toMatchObject({ lapseCount: 1, intervalMinutes: 10 })
    expect(gradeSchedule({ ...easy, ease: 1.3 }, 'again', now).ease).toBe(1.3)
    expect(gradeSchedule({ ...easy, intervalMinutes: 365 * 1440 }, 'easy', now).intervalMinutes).toBe(365 * 1440)
  })

  it('orders overdue and due before new, respects remaining goals, and allows more practice', () => {
    const values = [word('new-a'), word('due'), word('new-b'), word('overdue'), word('later'), word('legacy')]
    const earlier = new Date(2026, 11, 1, 7)
    let state = { ...emptyWorkspace(), goals: { newWords: 1, reviews: 2 } }
    state = recordReview(state, 'due', 'good', earlier)
    state = recordReview(state, 'overdue', 'good', new Date(2026, 10, 30, 8))
    state = recordReview(state, 'later', 'good', now)
    state.progress.legacy = { status: 'mastered' }
    const filters = { department: 'ems', topic: 'work', difficulty: 'basic', priority: 'high' }
    expect(dailyQueue(values, state, filters, now).map(({ id }) => id)).toEqual(['legacy', 'overdue'])
    expect(dailyQueue(values, state, filters, now, true).map(({ id }) => id)).toEqual(['legacy', 'overdue', 'due', 'new-a', 'new-b'])
    expect(dailyQueue(values, state, { ...filters, priority: 'low' }, now)).toEqual([])
  })

  it('uses local date boundaries and actual persisted attempts for streak, recall and hard words', () => {
    const entries = [word('a'), word('b'), word('c')]
    let state = recordReview(emptyWorkspace(), 'a', 'easy', new Date(2026, 11, 1, 23, 59))
    state = recordReview(state, 'a', 'again', new Date(2026, 11, 2, 0, 1))
    state = recordReview(state, 'a', 'good', now)
    state = recordReview(state, 'b', 'easy', now)
    expect(dailyCompleted(state, now)).toEqual({ newWords: 1, reviews: 2 })
    const stats = learningStatistics(entries, state, now)
    expect(stats).toMatchObject({ total: 3, fresh: 1, review: 1, learned: 1, recall: 50, streak: 2 })
    expect(stats.daily.slice(-2).map(({ count }) => count)).toEqual([1, 3])
    expect(stats.weekly.at(-1)?.count).toBe(4)
    expect(stats.difficult[0]).toMatchObject({ entry: { id: 'a' }, score: 2 })
    expect(learningStatistics(entries, emptyWorkspace(), now)).toMatchObject({ recall: null, streak: 0 })
  })
})
