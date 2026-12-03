import { describe, expect, it } from 'vitest'
import { createSession, getFlashcardShortcut, moveCard, rateCard } from './flashcardSession'

function event(key: string, extra: Partial<KeyboardEvent> = {}) {
  return { key, repeat: false, isComposing: false, ctrlKey: false, metaKey: false,
    altKey: false, shiftKey: false, defaultPrevented: false, ...extra }
}

describe('flashcard session', () => {
  it('shuffles a copy of the original deck and clamps navigation', () => {
    const ids = ['a', 'b', 'c']
    const session = createSession(ids, true, () => 0)
    expect(session.ids).toEqual(['b', 'c', 'a'])
    expect(ids).toEqual(['a', 'b', 'c'])
    expect(moveCard(session, -1)).toBe(session)
    expect(moveCard({ ...session, revealed: true }, 1)).toMatchObject({ index: 1, revealed: false })
    const last = { ...session, index: 2 }
    expect(moveCard(last, 1)).toBe(last)
  })

  it('grades revealed cards, finds skipped cards and finishes after all unique cards are rated', () => {
    const initial = moveCard(createSession(['a', 'b', 'c'], false), 1)
    expect(rateCard(initial, 'again')).toBe(initial)
    const next = rateCard({ ...initial, revealed: true }, 'hard')
    expect(next).toMatchObject({ ratings: { b: 'hard' }, index: 2, revealed: false })
    const skipped = rateCard({ ...next, revealed: true }, 'good')
    expect(skipped.index).toBe(0)
    const done = rateCard({ ...skipped, revealed: true }, 'easy')
    expect(done).toMatchObject({ ratings: { a: 'easy', b: 'hard', c: 'good' }, finished: true })
    expect(moveCard(done, 1)).toBe(done)
  })

  it('keeps one rating for a card when it is revisited', () => {
    const first = rateCard({ ...createSession(['a', 'b'], false), revealed: true }, 'again')
    const back = moveCard(first, -1)
    expect(rateCard({ ...back, revealed: true }, 'hard')).toMatchObject({ ratings: { a: 'hard' }, index: 1 })
  })

  it('maps all requested keys and leaves editing, IME and native Space alone', () => {
    expect([' ', 'ArrowLeft', 'ArrowRight', '1', '2', '3', '4'].map((key) =>
      getFlashcardShortcut(event(key), false, false),
    )).toEqual(['reveal', 'previous', 'next', 'again', 'hard', 'good', 'easy'])
    expect(getFlashcardShortcut(event('1'), true, true)).toBeUndefined()
    expect(getFlashcardShortcut(event(' '), false, true)).toBeUndefined()
    expect(getFlashcardShortcut(event('1', { repeat: true }), false, false)).toBeUndefined()
    expect(getFlashcardShortcut(event('ArrowLeft', { isComposing: true }), false, false)).toBeUndefined()
    expect(getFlashcardShortcut(event('ArrowRight', { altKey: true }), false, false)).toBeUndefined()
  })
})
