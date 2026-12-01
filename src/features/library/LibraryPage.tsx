import { useState } from 'react'
import { useSearchParams } from 'react-router'
import { pages } from '../../app/routes'
import { EmptyState } from '../../components/EmptyState'
import { PageHeading } from '../../components/PageHeading'
import { VocabularyCard } from '../../components/VocabularyCard'
import { bundledVocabulary } from '../../domain/bundledVocabulary'
import type { CatalogEntry, VocabularyEntry } from '../../domain/vocabulary'
import { personalVocabularyStore } from '../../storage/stores'
import { filterVocabulary } from '../../domain/vocabularyCatalog'

const pageSize = 24

function CatalogFilter({ label, all, items, value, onChange }: {
  label: string
  all: string
  items: CatalogEntry[]
  value: string
  onChange: (value: string) => void
}) {
  return (
    <label>
      {label}
      <select value={value} onChange={(event) => onChange(event.target.value)}>
        <option value="">{all}</option>
        {items.map(({ id, nameVi }) => <option key={id} value={id}>{nameVi}</option>)}
      </select>
    </label>
  )
}

function VocabularySection({ title, entries, showFurigana }: {
  title: string
  entries: VocabularyEntry[]
  showFurigana: boolean
}) {
  const [limit, setLimit] = useState(pageSize)
  const remaining = entries.length - limit

  return (
    <section className="library-section">
      <h2 className="section-title">{title}</h2>
      <ul className="vocabulary-grid">
        {entries.slice(0, limit).map((entry) => (
          <li key={entry.id}><VocabularyCard entry={entry} showFurigana={showFurigana} /></li>
        ))}
      </ul>
      {remaining > 0 && (
        <button className="action-link vocabulary-more" type="button" onClick={() => setLimit(limit + pageSize)}>
          Xem thêm {Math.min(remaining, pageSize)} từ
        </button>
      )}
    </section>
  )
}

export function LibraryPage({ showFurigana }: { showFurigana: boolean }) {
  const [personal] = useState(() => personalVocabularyStore.read())
  const [params, setParams] = useSearchParams()
  const { categories: { departments, topics }, vocabulary, status } = bundledVocabulary
  const department = departments.find(({ id }) => id === params.get('department'))?.id ?? ''
  const topic = topics.find(({ id }) => id === params.get('topic'))?.id ?? ''
  const standardEntries = filterVocabulary(vocabulary.entries, department, topic)
  const personalEntries = filterVocabulary(personal.status === 'ok' ? personal.value : [], department, topic)
  const filterKey = `${department}/${topic}`

  function changeFilter(name: 'department' | 'topic', value: string) {
    const next = new URLSearchParams(params)
    if (value) next.set(name, value)
    else next.delete(name)
    setParams(next)
  }

  return (
    <>
      <PageHeading title="Thư viện" description="Từ vựng tiếng Nhật cho công việc." />
      {status === 'invalid' && <p className="save-notice" role="status">Không đọc được bộ từ vựng chuẩn.</p>}
      {(personal.status === 'invalid' || personal.status === 'unavailable') && (
        <p className="save-notice" role="status">Không đọc được từ vựng cá nhân trên trình duyệt này.</p>
      )}
      {(departments.length > 0 || topics.length > 0) && (
        <div className="vocabulary-filters">
          {departments.length > 0 && (
            <CatalogFilter label="Phòng ban" all="Tất cả phòng ban" items={departments} value={department}
              onChange={(value) => changeFilter('department', value)} />
          )}
          {topics.length > 0 && (
            <CatalogFilter label="Chủ đề" all="Tất cả chủ đề" items={topics} value={topic}
              onChange={(value) => changeFilter('topic', value)} />
          )}
        </div>
      )}
      <p className="vocabulary-count" role="status">
        {personalEntries.length > 0
          ? `${standardEntries.length + personalEntries.length} từ · ${standardEntries.length} từ chuẩn · ${personalEntries.length} từ cá nhân`
          : `${standardEntries.length} từ chuẩn`}
      </p>
      {standardEntries.length > 0 && (
        <VocabularySection key={`standard/${filterKey}`} title="Từ vựng chuẩn"
          entries={standardEntries} showFurigana={showFurigana} />
      )}
      {personalEntries.length > 0 && (
        <VocabularySection key={`personal/${filterKey}`} title="Từ vựng cá nhân"
          entries={personalEntries} showFurigana={showFurigana} />
      )}
      {standardEntries.length === 0 && personalEntries.length === 0 && (
        <EmptyState
          icon={pages.library.icon}
          title={department || topic ? 'Không có từ phù hợp' : 'Thư viện chưa có từ vựng'}
          description={department || topic ? 'Hãy chọn phòng ban hoặc chủ đề khác.' : 'Từ vựng sẽ xuất hiện khi có dữ liệu hợp lệ.'}
        />
      )}
    </>
  )
}
