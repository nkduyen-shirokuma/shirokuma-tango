import { Link } from 'react-router'
import { pages } from '../app/routes'
import { Heart } from 'lucide-react'
import { learningStatuses } from '../domain/learning'
import type { ReviewStatus, VocabularyEntry } from '../domain/vocabulary'
import { JapaneseTerm } from './JapaneseTerm'
import { PronunciationControls } from './PronunciationControls'

interface VocabularyCardProps {
  entry: VocabularyEntry
  showFurigana: boolean
  categoryNames: string[]
  status: ReviewStatus
  favorite: boolean
  onFavorite: () => void
}

export function VocabularyCard({ entry, showFurigana, categoryNames, status, favorite, onFavorite }: VocabularyCardProps) {
  const related = [
    { label: 'Đồng nghĩa', values: entry.synonyms },
    { label: 'Trái nghĩa', values: entry.antonyms },
    { label: 'Cách diễn đạt liên quan', values: entry.relatedExpressions },
  ].filter(({ values }) => values?.length)

  return (
    <article className="surface vocabulary-card">
      <div className="vocabulary-card-heading">
        <h3 className="vocabulary-term"><JapaneseTerm entry={entry} showFurigana={showFurigana} /></h3>
        <button type="button" className="favorite-button" aria-label={`Yêu thích ${entry.term}`}
          aria-pressed={favorite} onClick={onFavorite}>
          <Heart size={19} aria-hidden="true" fill={favorite ? 'currentColor' : 'none'} />
        </button>
      </div>
      <dl className="vocabulary-meanings">
        <div><dt>Âm Hán Việt</dt><dd>{entry.sinoVietnamese ?? '—'}</dd></div>
        <div><dt>Nghĩa tiếng Việt</dt><dd>{entry.meaningVi}</dd></div>
      </dl>
      <p className="learning-note">{learningStatuses.find(({ value }) => value === status)?.label}</p>
      <details className="vocabulary-examples">
        <summary>Chi tiết và phát âm</summary>
        <PronunciationControls term={entry.term} />
        {!!entry.examples?.length && (
          <>
            <h4>Ví dụ</h4>
            <ul>
              {entry.examples.map(({ ja, vi }, index) => (
                <li key={`${ja}\n${vi}\n${index}`}><p lang="ja">{ja}</p><p>{vi}</p></li>
              ))}
            </ul>
          </>
        )}
        {entry.personalNotes && <div><h4>Ghi chú cá nhân</h4><p>{entry.personalNotes}</p></div>}
        {entry.usageNotes && <div><h4>Cách dùng</h4><p>{entry.usageNotes}</p></div>}
        {!!entry.additionalMeaningsVi?.length && <div><h4>Nghĩa khác</h4><p>{entry.additionalMeaningsVi.join(' · ')}</p></div>}
        {related.map(({ label, values }) => <div key={label}><h4>{label}</h4><p lang="ja">{values?.join(' · ')}</p></div>)}
        {categoryNames.length > 0 && <div><h4>Phòng ban và chủ đề</h4><p>{categoryNames.join(' · ')}</p></div>}
        <Link className="secondary-action vocabulary-more" to={`${pages.add.path}?edit=${entry.id}`}>Sửa mục từ</Link>
      </details>
    </article>
  )
}
