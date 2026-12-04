import { Link } from 'react-router'
import { pages } from '../../app/routes'
import { useState, type FormEvent } from 'react'
import { useWorkspace } from '../../app/workspaceContext'
import { goalSchema } from '../../domain/workspace'
import { DataTransferPanel } from './DataTransferPanel'
import { Moon, Sun } from 'lucide-react'
import { PageHeading } from '../../components/PageHeading'
import type { Theme } from '../../storage/theme'

interface SettingsPageProps {
  theme: Theme
  onThemeChange: (theme: Theme) => void
  showFurigana: boolean
  onFuriganaChange: (show: boolean) => void
  hasFuriganaSaveError: boolean
}

const themeOptions = [
  { value: 'light', label: 'Sáng', icon: Sun },
  { value: 'dark', label: 'Tối', icon: Moon },
] as const

export function SettingsPage({
  theme, onThemeChange, showFurigana, onFuriganaChange, hasFuriganaSaveError,
}: SettingsPageProps) {
  const { snapshot, update } = useWorkspace()
  const [message, setMessage] = useState('')
  const { goals, preferences } = snapshot.value

  function saveLearningSettings(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const fields = new FormData(event.currentTarget)
    const newWords = goalSchema.safeParse(Number(fields.get('newWords')))
    const reviews = goalSchema.safeParse(Number(fields.get('reviews')))
    const speed = fields.get('pronunciationSpeed')
    if (!newWords.success || !reviews.success || (speed !== 'normal' && speed !== 'slow')) {
      setMessage('Mục tiêu phải là số nguyên không âm.')
      return
    }
    const result = update((value) => ({
      ...value, goals: { newWords: newWords.data, reviews: reviews.data },
      preferences: { ...value.preferences, pronunciationSpeed: speed },
    }))
    setMessage(result.ok ? 'Đã lưu cài đặt học.' : result.message)
  }

  return (
    <>
      <PageHeading title="Cài đặt" />
      {snapshot.status !== 'ok' && <p className="save-notice" role="alert">Không thể đọc dữ liệu cục bộ. Bản ghi hiện tại được giữ nguyên.</p>}
      <section className="surface settings-panel" aria-labelledby="appearance-heading">
        <h2 id="appearance-heading">Giao diện</h2>
        <p id="appearance-description">Lựa chọn của bạn được lưu trên trình duyệt này.</p>
        <fieldset aria-describedby="appearance-description" className="theme-options">
          <legend className="sr-only">Chế độ màu</legend>
          {themeOptions.map(({ value, label, icon: Icon }) => (
            <label className="theme-option" key={value}>
              <input
                type="radio"
                name="theme"
                value={value}
                checked={value === theme}
                onChange={() => onThemeChange(value)}
              />
              <Icon size={20} aria-hidden="true" />
              <span>{label}</span>
            </label>
          ))}
        </fieldset>
      </section>
      <section className="surface settings-panel" aria-labelledby="reading-heading">
        <h2 id="reading-heading">Cách đọc</h2>
        <p id="furigana-description">Hiện cách đọc hiragana trong Thư viện và Thẻ ghi nhớ.</p>
        <label className="theme-option preference-option">
          <input
            type="checkbox"
            checked={showFurigana}
            aria-describedby="furigana-description"
            onChange={(event) => onFuriganaChange(event.target.checked)}
          />
          Hiện furigana
        </label>
        {hasFuriganaSaveError && (
          <p role="status">Trình duyệt không lưu được tùy chọn furigana. Thay đổi hiện tại có hiệu lực đến khi tải lại.</p>
        )}
      </section>
      <form className="surface workspace-panel" key={JSON.stringify([goals, preferences.pronunciationSpeed])} onSubmit={saveLearningSettings}>
        <h2 className="section-title">Mục tiêu và tốc độ học</h2>
        <div className="workspace-fields">
          <label>Từ mới mỗi ngày<input type="number" name="newWords" min={0} required defaultValue={goals.newWords} /></label>
          <label>Lượt ôn mỗi ngày<input type="number" name="reviews" min={0} required defaultValue={goals.reviews} /></label>
          <label>Tốc độ phát âm mặc định<select name="pronunciationSpeed" defaultValue={preferences.pronunciationSpeed}>
            <option value="normal">Thường</option><option value="slow">Chậm</option>
          </select></label>
        </div>
        <button className="action-link" type="submit">Lưu cài đặt học</button>
        {message && <p className="save-notice" role="status">{message}</p>}
      </form>
      <section className="surface workspace-panel">
        <h2 className="section-title">Tích hợp AI</h2>
        <p>Tạo prompt và xem trước từ vựng do trợ lý đề xuất.</p>
        <Link className="secondary-action" to={pages.ai.path}>Mở Tích hợp AI</Link>
      </section>
      <DataTransferPanel />
    </>
  )
}
