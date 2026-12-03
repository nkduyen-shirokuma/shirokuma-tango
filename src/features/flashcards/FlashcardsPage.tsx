import { useState } from 'react'
import { Link } from 'react-router'
import { pages } from '../../app/routes'
import { useLearningProgress } from '../../app/useLearningProgress'
import { LearningSelect } from '../../components/LearningSelect'
import { PageHeading } from '../../components/PageHeading'
import { useCatalog } from '../../app/useCatalog'
import { useCurrentTime } from '../../app/useCurrentTime'
import { useWorkspace } from '../../app/workspaceContext'
import { dailyQueue, hasStudied } from '../../domain/scheduling'
import { learningStatistics } from '../../domain/statistics'
import { grades, type Grade } from '../../domain/learning'
import { searchVocabulary } from '../../domain/vocabularyCatalog'
import { FlashcardPlayer } from './FlashcardPlayer'
import { createSession, moveCard, rateCard, type FlashcardSession } from './flashcardSession'

const directions = [
  { value: 'ja', label: 'Tiếng Nhật → tiếng Việt' },
  { value: 'vi', label: 'Tiếng Việt → tiếng Nhật' },
]
const pools = [
  { value: 'all', label: 'Tất cả từ' },
  { value: 'favorite', label: 'Từ yêu thích' },
  { value: 'unknown', label: 'Từ chưa thuộc' },
]

export function FlashcardsPage({ showFurigana, review = false }: { showFurigana: boolean; review?: boolean }) {
  const [direction, setDirection] = useState('ja')
  const [department, setDepartment] = useState('')
  const [topic, setTopic] = useState('')
  const [pool, setPool] = useState('all')
  const [difficulty, setDifficulty] = useState('')
  const [priority, setPriority] = useState('')
  const [unlimited, setUnlimited] = useState(false)
  const [shuffled, setShuffled] = useState(false)
  const [session, setSession] = useState<FlashcardSession | null>(null)
  const [unsaved, setUnsaved] = useState(false)
  const { progress, progressUnavailable, update } = useLearningProgress()
  const { entries, categories, status } = useCatalog()
  const { snapshot: { value } } = useWorkspace()
  const now = useCurrentTime()
  const filters = { department, topic, difficulty, priority, favorites: pool === 'favorite' }
  const eligible = entries.filter(({ id }) => pool !== 'unknown' || progress[id]?.status !== 'mastered')
  const matching = review ? dailyQueue(eligible, value, filters, now, unlimited) : searchVocabulary(eligible, filters, progress)
  const stats = review ? learningStatistics(entries, value, now) : null
  const entry = session && entries.find(({ id }) => id === session.ids[session.index])

  function gradeCurrent(grade: Grade) {
    if (!entry || !session || !session.revealed || session.finished) return
    if (!update(entry.id, grade)) setUnsaved(true)
    setSession(rateCard(session, grade))
  }

  function start() {
    setUnsaved(false)
    const queue = review ? dailyQueue(eligible, value, filters, new Date(), unlimited) : matching
    const ids = queue.map(({ id }) => id)
    if (!ids.length) return
    const ordered = review && shuffled ? [
      ...ids.filter((id) => hasStudied(value, id)),
      ...createSession(ids.filter((id) => !hasStudied(value, id)), true).ids,
    ] : ids
    setSession(createSession(ordered, shuffled && !review))
  }

  return (
    <>
      <PageHeading title={review ? 'Ôn tập' : 'Thẻ ghi nhớ'} description="Tự nhớ đáp án, rồi đánh giá mức độ ghi nhớ." />
      {status === 'invalid' && <p className="save-notice" role="status">Không đọc được bộ từ vựng chuẩn.</p>}

      {(progressUnavailable || unsaved) &&
        <p className="save-notice" role="status">Một phần tiến độ học không đọc hoặc lưu được. Kết quả phiên vẫn hiển thị trên trang này.</p>}
      {stats && !session && <dl className="grade-summary stat-grid review-overview">
        <div><dt>Từ mới</dt><dd>{stats.fresh}</dd></div>
        <div><dt>Đến hạn hôm nay</dt><dd>{stats.dueToday}</dd></div>
        <div><dt>Quá hạn</dt><dd>{stats.overdue}</dd></div>
        <div><dt>Đang học</dt><dd>{stats.learning}</dd></div>
        <div><dt>Lượt ôn hoàn thành hôm nay</dt><dd>{stats.completed.reviews}</dd></div>
      </dl>}
      {!session && (
        <section className="surface learning-filter-panel flashcard-setup">
          <h2 className="section-title">Chọn bộ thẻ</h2>
          <div className="vocabulary-filters">
            <LearningSelect label="Chiều học" value={direction} items={directions} onChange={setDirection} />
            <LearningSelect label="Phòng ban" value={department} all="Tất cả phòng ban"
              items={categories.departments.map(({ id, nameVi }) => ({ value: id, label: nameVi }))} onChange={setDepartment} />
            <LearningSelect label="Chủ đề" value={topic} all="Tất cả chủ đề"
              items={categories.topics.map(({ id, nameVi }) => ({ value: id, label: nameVi }))} onChange={setTopic} />
            <LearningSelect label="Nhóm từ" value={pool} items={pools} onChange={setPool} />
            <LearningSelect label="Độ khó" value={difficulty} all="Mọi độ khó" onChange={setDifficulty}
              items={[{ value: 'basic', label: 'Cơ bản' }, { value: 'intermediate', label: 'Trung cấp' }, { value: 'advanced', label: 'Nâng cao' }]} />
            <LearningSelect label="Ưu tiên" value={priority} all="Mọi mức" onChange={setPriority}
              items={[{ value: 'low', label: 'Thấp' }, { value: 'normal', label: 'Thường' }, { value: 'high', label: 'Cao' }]} />
          </div>
          <label className="learning-check"><input type="checkbox" checked={shuffled}
            onChange={(event) => setShuffled(event.target.checked)} /> {review ? 'Trộn thứ tự từ mới' : 'Trộn thứ tự thẻ'}</label>
          {review && <label className="learning-check"><input type="checkbox" checked={unlimited}
            onChange={(event) => setUnlimited(event.target.checked)} /> Bỏ giới hạn mục tiêu cho phiên này</label>}
          <p className="learning-note" role="status">{matching.length} từ phù hợp</p>
          {review && <p className="learning-note">Thẻ quá hạn và đến hạn được xếp trước từ mới.</p>}
          {matching.length === 0 && <p>Hãy đổi bộ lọc hoặc đánh dấu yêu thích trong <Link className="inline-link" to={pages.library.path}>Thư viện</Link>.</p>}
          <button type="button" className="action-link" disabled={matching.length === 0} onClick={start}>Bắt đầu học</button>
        </section>
      )}
      {session?.finished && (
        <section className="surface learning-filter-panel flashcard-summary">
          <h2 className="section-title">Kết quả phiên học</h2>
          <p>Đã đánh giá {Object.keys(session.ratings).length}/{session.ids.length} từ.</p>
          <dl className="grade-summary">
            {grades.map(({ value, label }) => (
              <div key={value}><dt>{label}</dt><dd>{Object.values(session.ratings).filter((rating) => rating === value).length}</dd></div>
            ))}
          </dl>
          <button type="button" className="action-link" onClick={() => setSession(null)}>Chọn bộ thẻ mới</button>
        </section>
      )}
      {session && !session.finished && !entry && (
        <div className="save-notice">Bộ từ vừa thay đổi.
          <button className="secondary-action" type="button" onClick={() => setSession({ ...session, finished: true })}>Xem kết quả phiên</button>
        </div>
      )}
      {session && !session.finished && entry && (
        <FlashcardPlayer entry={entry} session={session} japaneseFirst={direction === 'ja'} showFurigana={showFurigana}
          onReveal={() => setSession({ ...session, revealed: true })}
          onMove={(direction) => setSession(moveCard(session, direction))}
          onGrade={gradeCurrent} onFinish={() => setSession({ ...session, finished: true })} />
      )}
    </>
  )
}
