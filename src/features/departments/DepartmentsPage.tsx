import { PageHeading } from '../../components/PageHeading'
import { bundledVocabulary } from '../../domain/bundledVocabulary'
import type { CatalogEntry } from '../../domain/vocabulary'

function CatalogList({ items }: { items: CatalogEntry[] }) {
  return (
    <ul className="catalog-list">
      {items.map(({ id, nameVi, nameJa }) => (
        <li className="surface" key={id}>
          {nameVi}
          {nameJa && <span lang="ja"> · {nameJa}</span>}
        </li>
      ))}
    </ul>
  )
}

export function DepartmentsPage() {
  const { departments, topics } = bundledVocabulary.categories

  return (
    <>
      <PageHeading title="Phòng ban" description="Danh mục phòng ban và chủ đề để phân loại từ vựng." />
      <section className="library-section">
        <h2 className="section-title">Danh mục phòng ban</h2>
        <CatalogList items={departments} />
      </section>
      <section className="library-section">
        <h2 className="section-title">Chủ đề</h2>
        <CatalogList items={topics} />
      </section>
    </>
  )
}
