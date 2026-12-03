import { useState } from 'react'
import { useSearchParams } from 'react-router'
import { pages } from '../../app/routes'
import { useLearningProgress } from '../../app/useLearningProgress'
import { EmptyState } from '../../components/EmptyState'
import { LearningSelect } from '../../components/LearningSelect'
import { PageHeading } from '../../components/PageHeading'
import { VocabularyCard } from '../../components/VocabularyCard'
import { useCatalog } from '../../app/useCatalog'
import { getLearningStatus, learningStatuses } from '../../domain/learning'
import type { LearningProgress, VocabularyEntry } from '../../domain/vocabulary'
import { searchVocabulary } from '../../domain/vocabularyCatalog'

const pageSize = 24
const difficulties = [
  { value: 'basic', label: 'Cơ bản' }, { value: 'intermediate', label: 'Trung cấp' },
  { value: 'advanced', label: 'Nâng cao' },
]
const priorities = [
  { value: 'high', label: 'Cao' }, { value: 'normal', label: 'Thường' }, { value: 'low', label: 'Thấp' },
]

function VocabularySection({ title, entries, showFurigana, names, progress, compact, toggleFavorite }: {
  title: string
  entries: VocabularyEntry[]
  showFurigana: boolean
  names: { departments: Map<string, string>; topics: Map<string, string> }
  progress: LearningProgress
  compact: boolean
  toggleFavorite: (id: string) => void
}) {
  const [limit, setLimit] = useState(pageSize)
  const remaining = entries.length - limit

  return (
    <section className="library-section">
      <h2 className="section-title">{title}</h2>
      <ul className={`vocabulary-grid${compact ? ' vocabulary-list' : ''}`}>
        {entries.slice(0, limit).map((entry) => {
          const categoryNames = [
            ...(entry.departmentIds ?? []).map((id) => names.departments.get(id)),
            ...(entry.topicIds ?? []).map((id) => names.topics.get(id)),
          ].filter((name): name is string => Boolean(name))
          return (
            <li key={entry.id}>
              <VocabularyCard entry={entry} showFurigana={showFurigana} categoryNames={categoryNames}
                status={getLearningStatus(progress, entry.id)} favorite={Boolean(progress[entry.id]?.favorite)}
                onFavorite={() => toggleFavorite(entry.id)} />
            </li>
          )
        })}
      </ul>
      {remaining > 0 && (
        <button className="action-link vocabulary-more" type="button" onClick={() => setLimit((value) => value + pageSize)}>
          Xem thêm {Math.min(remaining, pageSize)} từ
        </button>
      )}
    </section>
  )
}

export function LibraryPage({ showFurigana }: { showFurigana: boolean }) {
  const { progress, progressUnavailable, saveFailed, update } = useLearningProgress()
  const [params, setParams] = useSearchParams()
  const { categories: { departments, topics }, entries, status } = useCatalog()
  const selectors = [
    { key: 'department', label: 'Phòng ban', all: 'Tất cả', items: departments.map(({ id, nameVi }) => ({ value: id, label: nameVi })) },
    { key: 'topic', label: 'Chủ đề', all: 'Tất cả', items: topics.map(({ id, nameVi }) => ({ value: id, label: nameVi })) },
    { key: 'difficulty', label: 'Độ khó', all: 'Mọi độ khó', items: difficulties },
    { key: 'priority', label: 'Mức ưu tiên', all: 'Mọi mức ưu tiên', items: priorities },
    { key: 'status', label: 'Trạng thái học', all: 'Mọi trạng thái', items: learningStatuses },
  ] as const
  function selected(key: typeof selectors[number]['key']) {
    return selectors.find((selector) => selector.key === key)?.items.find(({ value }) => value === params.get(key))?.value ?? ''
  }
  const filters = {
    department: selected('department'), topic: selected('topic'), query: params.get('q') ?? '',
    difficulty: selected('difficulty'), priority: selected('priority'), status: selected('status'),
    favorites: params.get('favorites') === '1',
  }
  const compact = params.get('view') === 'list'
  const activeFilters = Object.values(filters).some(Boolean)
  const matches = searchVocabulary(entries, filters, progress)
  const standardEntries = matches.filter(({ id }) => !id.startsWith('user-'))
  const personalEntries = matches.filter(({ id }) => id.startsWith('user-'))
  const filterKey = JSON.stringify(filters)
  const sectionProps = {
    showFurigana, progress, compact, toggleFavorite: (id: string) => update(id, 'toggle-favorite'),
    names: {
      departments: new Map(departments.map(({ id, nameVi }) => [id, nameVi])),
      topics: new Map(topics.map(({ id, nameVi }) => [id, nameVi])),
    },
  }

  function changeFilter(name: string, value: string) {
    const next = new URLSearchParams(params)
    if (value) next.set(name, value)
    else next.delete(name)
    setParams(next, { replace: name === 'q' })
  }

  return (
    <>
      <PageHeading title="Thư viện" description="Từ vựng tiếng Nhật cho công việc." />
      {status === 'invalid' && <p className="save-notice" role="status">Không đọc được bộ từ vựng chuẩn.</p>}
      {(progressUnavailable || saveFailed) && <p className="save-notice" role="status">Trình duyệt không đọc hoặc lưu được tiến độ.</p>}
      <div className="learning-filter-panel surface">
        <label className="vocabulary-search">Tìm từ vựng
          <input type="search" value={filters.query} placeholder="Nhập từ, cách đọc hoặc nghĩa"
            onChange={(event) => changeFilter('q', event.target.value)} />
        </label>
        <div className="vocabulary-filters">
          {selectors.slice(0, 2).filter(({ items }) => items.length > 0).map(({ key, label, all, items }) => (
            <LearningSelect key={key} label={label} all={all} items={items} value={filters[key]}
              onChange={(value) => changeFilter(key, value)} />
          ))}
        </div>
        <details className="extra-filters" open={Boolean(filters.difficulty || filters.priority || filters.status)}>
          <summary>Bộ lọc khác</summary>
          <div className="vocabulary-filters">
            {selectors.slice(2).map(({ key, label, all, items }) => (
              <LearningSelect key={key} label={label} all={all} items={items} value={filters[key]}
                onChange={(value) => changeFilter(key, value)} />
            ))}
          </div>
        </details>
        <div className="learning-actions">
          <label className="learning-check"><input type="checkbox" checked={filters.favorites}
            onChange={(event) => changeFilter('favorites', event.target.checked ? '1' : '')} /> Chỉ từ yêu thích</label>
          <button type="button" className="secondary-action" disabled={!activeFilters}
            onClick={() => setParams(compact ? { view: 'list' } : {})}>Xóa bộ lọc</button>
        </div>
      </div>
      <div className="library-toolbar">
        <p className="vocabulary-count" role="status">
          {personalEntries.length > 0
            ? `${standardEntries.length + personalEntries.length} từ · ${standardEntries.length} từ chuẩn · ${personalEntries.length} từ cá nhân`
            : `${standardEntries.length} từ chuẩn`}
        </p>
        <div className="learning-actions" role="group" aria-label="Kiểu hiển thị">
          <button type="button" className="secondary-action" aria-pressed={!compact} onClick={() => changeFilter('view', '')}>Thẻ</button>
          <button type="button" className="secondary-action" aria-pressed={compact} onClick={() => changeFilter('view', 'list')}>Danh sách</button>
        </div>
      </div>
      {standardEntries.length > 0 && <VocabularySection key={`standard/${filterKey}`}
        title="Từ vựng chuẩn" entries={standardEntries} {...sectionProps} />}
      {personalEntries.length > 0 && <VocabularySection key={`personal/${filterKey}`}
        title="Từ vựng cá nhân" entries={personalEntries} {...sectionProps} />}
      {standardEntries.length === 0 && personalEntries.length === 0 && (
        <EmptyState icon={pages.library.icon} title={activeFilters ? 'Không có từ phù hợp' : 'Thư viện chưa có từ vựng'}
          description={activeFilters ? 'Thử tìm từ khác hoặc xóa bộ lọc.' : 'Từ vựng sẽ xuất hiện khi có dữ liệu hợp lệ.'} />
      )}
    </>
  )
}
