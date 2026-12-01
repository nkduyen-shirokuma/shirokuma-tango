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
  return (
    <>
      <PageHeading title="Cài đặt" />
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
        <p id="furigana-description">Hiện hiragana phía trên chữ tiếng Nhật khi mục từ có cách đọc.</p>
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
    </>
  )
}
