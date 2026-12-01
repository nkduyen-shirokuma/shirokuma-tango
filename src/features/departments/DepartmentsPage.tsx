import { Link } from 'react-router'
import { pages } from '../../app/routes'
import { PageHeading } from '../../components/PageHeading'
import { bundledVocabulary } from '../../domain/bundledVocabulary'
import type { CatalogEntry } from '../../domain/vocabulary'
import { countVocabularyCategories } from '../../domain/vocabularyCatalog'

const counts = countVocabularyCategories(bundledVocabulary.vocabulary.entries)

function CatalogList({ items, totals, filter }: {
  items: CatalogEntry[]
  totals: Map<string, number>
  filter: 'department' | 'topic'
}) {
  if (items.length === 0) return <p>Chưa có danh mục.</p>

  return (
    <ul className="catalog-list">
      {items.map(({ id, nameVi, nameJa }) => (
        <li key={id}>
          <Link className="surface catalog-link" to={{ pathname: pages.library.path, search: `?${filter}=${id}` }}>
            {nameVi}
            {nameJa && <span className="catalog-name-ja" lang="ja">{nameJa}</span>}
            <span className="catalog-count">{totals.get(id) ?? 0} từ chuẩn</span>
          </Link>
        </li>
      ))}
    </ul>
  )
}

export function DepartmentsPage() {
  const { categories: { departments, topics }, status } = bundledVocabulary

  return (
    <>
      <PageHeading title="Phòng ban" description="Chọn phòng ban hoặc chủ đề để mở bộ từ tương ứng trong Thư viện." />
      {status === 'invalid' && <p className="save-notice" role="status">Không đọc được bộ từ vựng chuẩn.</p>}
      <section className="library-section">
        <h2 className="section-title">Danh mục phòng ban</h2>
        <CatalogList items={departments} totals={counts.departments} filter="department" />
      </section>
      <section className="library-section">
        <h2 className="section-title">Chủ đề</h2>
        <CatalogList items={topics} totals={counts.topics} filter="topic" />
      </section>
    </>
  )
}
