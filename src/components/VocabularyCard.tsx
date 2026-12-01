import type { VocabularyEntry } from '../domain/vocabulary'

interface VocabularyCardProps {
  entry: VocabularyEntry
  showFurigana: boolean
}

export function VocabularyCard({ entry, showFurigana }: VocabularyCardProps) {
  return (
    <article className="surface vocabulary-card">
      <h3 lang="ja" className="vocabulary-term">
        {showFurigana && entry.reading ? (
          <ruby>{entry.term}<rt>{entry.reading}</rt></ruby>
        ) : entry.term}
      </h3>
      <dl className="vocabulary-meanings">
        <div>
          <dt>Âm Hán Việt</dt>
          <dd>{entry.sinoVietnamese ?? '—'}</dd>
        </div>
        <div>
          <dt>Nghĩa tiếng Việt</dt>
          <dd>{entry.meaningVi}</dd>
        </div>
      </dl>
      {!!entry.examples?.length && (
        <details className="vocabulary-examples">
          <summary>Ví dụ</summary>
          <ul>
            {entry.examples.map(({ ja, vi }, index) => (
              <li key={`${ja}\n${vi}\n${index}`}>
                <p lang="ja">{ja}</p>
                <p>{vi}</p>
              </li>
            ))}
          </ul>
        </details>
      )}
    </article>
  )
}
