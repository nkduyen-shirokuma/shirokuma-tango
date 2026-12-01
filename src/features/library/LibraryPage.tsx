import { useState } from 'react'
import { PageHeading } from '../../components/PageHeading'
import { VocabularyCard } from '../../components/VocabularyCard'
import { bundledVocabulary } from '../../domain/bundledVocabulary'
import { personalVocabularyStore } from '../../storage/stores'

export function LibraryPage({ showFurigana }: { showFurigana: boolean }) {
  const [personal] = useState(() => personalVocabularyStore.read())
  const sections = [
    { title: 'Từ vựng mẫu', entries: bundledVocabulary.vocabulary.entries },
    { title: 'Từ vựng cá nhân', entries: personal.status === 'ok' ? personal.value : [] },
  ]

  return (
    <>
      <PageHeading title="Thư viện" description="Từ vựng tiếng Nhật cho công việc." />
      {(personal.status === 'invalid' || personal.status === 'unavailable') && (
        <p className="save-notice" role="status">Không đọc được từ vựng cá nhân trên trình duyệt này.</p>
      )}
      {sections.filter(({ entries }) => entries.length > 0).map(({ title, entries }) => (
        <section className="library-section" key={title}>
          <h2 className="section-title">{title}</h2>
          <ul className="vocabulary-grid">
            {entries.map((entry) => (
              <li key={entry.id}><VocabularyCard entry={entry} showFurigana={showFurigana} /></li>
            ))}
          </ul>
        </section>
      ))}
    </>
  )
}
