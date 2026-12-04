import { Link } from 'react-router'
import { pages } from '../../app/routes'
import { useCatalog } from '../../app/useCatalog'
import { useCurrentTime } from '../../app/useCurrentTime'
import { useWorkspace } from '../../app/workspaceContext'
import { PageHeading } from '../../components/PageHeading'
import { summarizeLearning } from '../../domain/learning'
import { learningStatistics } from '../../domain/statistics'
import { filterVocabulary } from '../../domain/vocabularyCatalog'

function HistoryChart({ title, data }: { title: string; data: { date: string; count: number }[] }) {
  const max = Math.max(1, ...data.map(({ count }) => count))
  return (
    <section className="surface workspace-panel">
      <h2 className="section-title">{title}</h2>
      <ul className="history-bars">{data.map(({ date, count }) => (
        <li key={date}><time dateTime={date}>{date.slice(8)}/{date.slice(5, 7)}</time>
          <meter value={count} max={max} aria-label={`${date}, ${count} lượt đánh giá`} /><span>{count}</span>
        </li>
      ))}</ul>
    </section>
  )
}

export function StatisticsPage() {
  const { entries, categories } = useCatalog()
  const { snapshot } = useWorkspace()
  const today = useCurrentTime()
  const stats = learningStatistics(entries, snapshot.value, today)
  const counts = [
    ['Tổng từ', stats.total], ['Từ mới', stats.fresh], ['Đang học', stats.learning],
    ['Đang ôn', stats.review], ['Đã thuộc', stats.learned], ['Đến hạn hôm nay', stats.dueToday],
    ['Quá hạn', stats.overdue], ['Lượt ôn đã hoàn thành hôm nay', stats.completed.reviews],
    ['Chuỗi ngày học', stats.streak], ['Tỷ lệ nhớ lại', stats.recall === null ? '—' : `${stats.recall}%`],
  ] as const

  return (
    <>
      <PageHeading title="Thống kê" description="Kết quả học từ dữ liệu đã lưu trên trình duyệt." />
      {snapshot.status !== 'ok' && <p className="save-notice" role="status">Một phần dữ liệu cục bộ không đọc được.</p>}
      <section className="surface workspace-panel">
        <h2 className="section-title">Tiến độ học</h2>
        <dl className="grade-summary stat-grid">
          {counts.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
        </dl>
        <p className="learning-note">Tỷ lệ nhớ lại là phần trăm lượt ôn được đánh giá Tốt hoặc Dễ, tính sau lần học đầu tiên của mỗi từ.</p>
      </section>
      {snapshot.value.history.length ? <div className="workspace-columns">
        <HistoryChart title="7 ngày gần nhất" data={stats.daily} />
        <HistoryChart title="7 tuần gần nhất" data={stats.weekly} />
      </div> : <section className="surface workspace-panel">
        <h2 className="section-title">Lịch sử học</h2><p>Chưa có lượt đánh giá được ghi nhận.</p>
        <Link className="action-link" to={pages.review.path}>Mở Ôn tập</Link>
      </section>}
      <div className="workspace-columns">
        {([{ key: 'departments', filter: 'department', title: 'Theo phòng ban' },
          { key: 'topics', filter: 'topic', title: 'Theo chủ đề' }] as const).map(({ key, filter, title }) => (
          <section className="surface workspace-panel" key={key}>
            <h2 className="section-title">{title}</h2>
            <ul className="workspace-items">{categories[key].map(({ id, nameVi }) => {
              const group = filterVocabulary(entries, filter === 'department' ? id : '', filter === 'topic' ? id : '')
              const count = summarizeLearning(group, snapshot.value.progress).mastered
              return <li key={id}><Link className="inline-link" to={`${pages.library.path}?${filter}=${id}`}>{nameVi}</Link>
                <span>{count}/{group.length} đã thuộc</span></li>
            })}</ul>
          </section>
        ))}
      </div>
      <section className="surface workspace-panel">
        <h2 className="section-title">Từ khó nhớ</h2>
        {stats.difficult.length ? <ol className="workspace-items">
          {stats.difficult.map(({ entry, score }) => <li key={entry.id}>
            <span><strong lang="ja">{entry.term}</strong> · {entry.meaningVi}</span><span>{score} điểm khó</span>
          </li>)}
        </ol> : <p>Chưa có từ được đánh giá Học lại hoặc Khó trong lượt ôn.</p>}
        <p className="learning-note">Học lại tính 2 điểm, Khó tính 1 điểm. Điểm chỉ lấy từ các lượt ôn sau lần học đầu tiên.</p>
      </section>
    </>
  )
}
