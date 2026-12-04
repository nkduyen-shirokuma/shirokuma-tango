import { Link } from 'react-router'
import { pages } from '../../app/routes'
import { useLearningProgress } from '../../app/useLearningProgress'
import { PageHeading } from '../../components/PageHeading'
import { useCatalog } from '../../app/useCatalog'
import { summarizeLearning } from '../../domain/learning'
import type { CatalogEntry, LearningProgress, VocabularyEntry } from '../../domain/vocabulary'
import { filterVocabulary } from '../../domain/vocabularyCatalog'

function CatalogList({ items, entries, progress, filter }: {
  items: CatalogEntry[]
  entries: VocabularyEntry[]
  progress: LearningProgress
  filter: 'department' | 'topic'
}) {
  if (items.length === 0) return <p>Chưa có danh mục.</p>

  return (
    <ul className="catalog-list">
      {items.map(({ id, nameVi, nameJa }) => {
        const group = filterVocabulary(entries,
          filter === 'department' ? id : '', filter === 'topic' ? id : '')
        const totals = summarizeLearning(group, progress)
        return (
          <li key={id}>
            <Link className="surface catalog-link" to={{ pathname: pages.library.path, search: `?${filter}=${id}` }}>
              {nameVi}
              {nameJa && <span className="catalog-name-ja" lang="ja">{nameJa}</span>}
              <span className="catalog-count">{group.length} từ</span>
              <span className="catalog-count">{totals.mastered} đã thuộc · {totals.learning} đang học</span>
            </Link>
          </li>
        )
      })}
    </ul>
  )
}

export function DepartmentsPage() {
  const { categories: { departments, topics }, entries, status } = useCatalog()
  const { progress, progressUnavailable } = useLearningProgress()

  return (
    <>
      <PageHeading title="Phòng ban" description="Chọn phòng ban hoặc chủ đề để mở bộ từ tương ứng trong Thư viện." />
      {status === 'invalid' && <p className="save-notice" role="status">Không đọc được bộ từ vựng chuẩn.</p>}
      {progressUnavailable && <p className="save-notice" role="status">Không đọc được tiến độ học.</p>}
      <section className="library-section">
        <h2 className="section-title">Danh mục phòng ban</h2>
        <CatalogList items={departments} entries={entries} progress={progress} filter="department" />
      </section>
      <section className="library-section">
        <h2 className="section-title">Chủ đề</h2>
        <CatalogList items={topics} entries={entries} progress={progress} filter="topic" />
      </section>
    </>
  )
}
