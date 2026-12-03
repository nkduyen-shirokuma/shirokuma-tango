import { grades, type Grade } from '../../domain/learning'

export interface FlashcardSession {
  ids: string[]
  index: number
  revealed: boolean
  finished: boolean
  ratings: Partial<Record<string, Grade>>
}

export function createSession(ids: string[], shuffled: boolean, random = Math.random): FlashcardSession {
  const queue = [...ids]
  if (shuffled) {
    for (let index = queue.length - 1; index > 0; index--) {
      const swap = Math.floor(random() * (index + 1))
      const item = queue[index]
      queue[index] = queue[swap]
      queue[swap] = item
    }
  }
  return { ids: queue, index: 0, revealed: false, finished: false, ratings: {} }
}

export function moveCard(session: FlashcardSession, direction: -1 | 1): FlashcardSession {
  const index = session.index + direction
  if (session.finished || index < 0 || index >= session.ids.length) return session
  return { ...session, index, revealed: false }
}

export function rateCard(session: FlashcardSession, grade: Grade): FlashcardSession {
  const id = session.ids[session.index]
  if (!session.revealed || session.finished || !id) return session

  const ratings = { ...session.ratings, [id]: grade }
  const isUnrated = (id: string) => !Object.hasOwn(ratings, id)
  const later = session.ids.findIndex((value, index) => index > session.index && isUnrated(value))
  const next = later === -1 ? session.ids.findIndex(isUnrated) : later
  return { ...session, ratings, revealed: false, finished: next === -1, index: next === -1 ? session.index : next }
}

export type FlashcardShortcut = 'reveal' | 'previous' | 'next' | Grade

export function getFlashcardShortcut(event: Pick<KeyboardEvent,
  'key' | 'repeat' | 'isComposing' | 'ctrlKey' | 'metaKey' | 'altKey' | 'shiftKey' | 'defaultPrevented'
>, editing: boolean, interactive: boolean): FlashcardShortcut | undefined {
  if (editing || event.defaultPrevented || event.repeat || event.isComposing ||
      event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return
  if (event.key === ' ') return interactive ? undefined : 'reveal'
  if (event.key === 'ArrowLeft') return 'previous'
  if (event.key === 'ArrowRight') return 'next'
  return grades.find(({ key }) => key === event.key)?.value
}
