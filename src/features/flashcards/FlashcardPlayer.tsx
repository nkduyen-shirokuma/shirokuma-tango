import { useEffect } from 'react'
import { JapaneseTerm } from '../../components/JapaneseTerm'
import { PronunciationControls } from '../../components/PronunciationControls'
import { grades, type Grade } from '../../domain/learning'
import type { VocabularyEntry } from '../../domain/vocabulary'
import { getFlashcardShortcut, type FlashcardSession } from './flashcardSession'

export function FlashcardPlayer({ entry, session, japaneseFirst, showFurigana, onReveal, onMove, onGrade, onFinish }: {
  entry: VocabularyEntry
  session: FlashcardSession
  japaneseFirst: boolean
  showFurigana: boolean
  onReveal: () => void
  onMove: (direction: -1 | 1) => void
  onGrade: (grade: Grade) => void
  onFinish: () => void
}) {
  useEffect(() => {
    function keyboard(event: KeyboardEvent) {
      const target = event.target instanceof Element ? event.target : null
      const editing = Boolean(target?.closest('input, select, textarea, [contenteditable]:not([contenteditable="false"]), [role="textbox"]'))
      const interactive = Boolean(target?.closest('button, a[href], summary, [role="button"]'))
      const action = getFlashcardShortcut(event, editing, interactive)
      if (!action || (!session.revealed && grades.some(({ value }) => value === action))) return

      event.preventDefault()
      if (action === 'reveal') onReveal()
      else if (action === 'previous') onMove(-1)
      else if (action === 'next') onMove(1)
      else onGrade(action)
    }

    window.addEventListener('keydown', keyboard)
    return () => window.removeEventListener('keydown', keyboard)
  }, [onReveal, onMove, onGrade, session.revealed])

  const rated = Object.keys(session.ratings).length
  const japanese = <JapaneseTerm entry={entry} showFurigana={showFurigana} />

  return (
    <section className="flashcard-session" aria-label="Phiên học">
      <div className="flashcard-progress">
        <div className="library-toolbar">
          <p>Thẻ {session.index + 1}/{session.ids.length}</p>
          <p>Đã đánh giá {rated}/{session.ids.length}</p>
        </div>
        <progress value={rated} max={session.ids.length} aria-label="Tiến độ phiên học" />
      </div>
      <article className="surface flashcard" aria-live="polite">
        <p className="learning-note">{japaneseFirst ? 'Tiếng Nhật' : 'Tiếng Việt'}</p>
        <h2 className={japaneseFirst ? 'vocabulary-term' : 'flashcard-meaning'}>
          {japaneseFirst ? japanese : entry.meaningVi}
        </h2>
        {session.revealed && (
          <div className="flashcard-answer">
            <p className="learning-note">Đáp án</p>
            {japaneseFirst ? <p className="flashcard-meaning">{entry.meaningVi}</p>
              : <p className="vocabulary-term">{japanese}</p>}
            <p className="learning-note">Âm Hán Việt · {entry.sinoVietnamese ?? '—'}</p>
          </div>
        )}
      </article>
      {(japaneseFirst || session.revealed) && <PronunciationControls key={entry.id} term={entry.term} />}
      <div className="learning-actions flashcard-actions" role="group" aria-label="Điều khiển thẻ">
        <button type="button" className="secondary-action" disabled={session.index === 0} onClick={() => onMove(-1)}>Thẻ trước</button>
        <button type="button" className="action-link" aria-expanded={session.revealed} disabled={session.revealed} onClick={onReveal}>
          {session.revealed ? 'Đã hiện đáp án' : 'Hiện đáp án'}
        </button>
        <button type="button" className="secondary-action" disabled={session.index + 1 >= session.ids.length} onClick={() => onMove(1)}>Thẻ sau</button>
      </div>
      {session.revealed && (
        <div className="learning-actions grade-actions" role="group" aria-label="Đánh giá từ">
          {grades.map(({ value, label, key }) => (
            <button type="button" className="secondary-action" aria-keyshortcuts={key} key={value} onClick={() => onGrade(value)}>
              <kbd>{key}</kbd> {label}
            </button>
          ))}
        </div>
      )}
      <div className="library-toolbar">
        <p className="learning-note">Phím cách hiện đáp án · ← và → đổi thẻ · 1–4 đánh giá</p>
        <button type="button" className="secondary-action" onClick={onFinish}>Kết thúc phiên</button>
      </div>
    </section>
  )
}
