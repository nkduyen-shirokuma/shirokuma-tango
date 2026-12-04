import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router'
import { useWorkspace } from '../../app/workspaceContext'
import { useCurrentTime } from '../../app/useCurrentTime'
import { dailyCompleted } from '../../domain/scheduling'
import { pages } from '../../app/routes'
import { NavigationCard } from '../../components/NavigationCard'

export function DashboardPage() {
  const { library, flashcards } = pages
  const { snapshot } = useWorkspace()
  const now = useCurrentTime()
  const { goals } = snapshot.value
  const completed = dailyCompleted(snapshot.value, now)

  return (
    <>
      <section className="dashboard-hero" aria-labelledby="dashboard-title">
        <div className="hero-content">
          <h1 id="dashboard-title">Tiếng Nhật<br className="hidden sm:block" /> cho công việc</h1>
          <p>Sổ tay từ vựng dành cho những cuộc họp, buổi đào tạo và trao đổi hằng ngày.</p>
          <Link className="action-link" to={library.path}>
            Mở thư viện <ArrowRight aria-hidden="true" size={18} />
          </Link>
        </div>
      </section>

      <section className="surface workspace-panel daily-goals">
        <h2 className="section-title">Mục tiêu hôm nay</h2>
        <div className="workspace-fields">
          <label>Từ mới · {completed.newWords}/{goals.newWords}
            <progress value={Math.min(completed.newWords, goals.newWords)} max={Math.max(1, goals.newWords)} /></label>
          <label>Lượt ôn · {completed.reviews}/{goals.reviews}
            <progress value={Math.min(completed.reviews, goals.reviews)} max={Math.max(1, goals.reviews)} /></label>
        </div>
        <Link className="secondary-action" to={pages.review.path}>Mở Ôn tập</Link>
      </section>

      <section className="dashboard-links" aria-labelledby="learning-title">
        <h2 id="learning-title">Không gian học</h2>
        <div className="grid gap-4 lg:grid-cols-2">
          <NavigationCard
            to={library.path}
            icon={library.icon}
            title={library.label}
            description="Nơi tra cứu từ vựng tiếng Nhật theo phòng ban và chủ đề."
          />
          <NavigationCard
            to={flashcards.path}
            icon={flashcards.icon}
            title={flashcards.label}
            description="Luyện ghi nhớ từ và nghĩa bằng thẻ ôn tập."
          />
        </div>
      </section>
    </>
  )
}
