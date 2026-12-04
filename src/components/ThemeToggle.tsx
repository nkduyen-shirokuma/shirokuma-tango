import { Moon, Sun } from 'lucide-react'
import type { Theme } from '../storage/theme'

interface ThemeToggleProps {
  theme: Theme
  onChange: (theme: Theme) => void
}

export function ThemeToggle({ theme, onChange }: ThemeToggleProps) {
  const isDark = theme === 'dark'
  const Icon = isDark ? Moon : Sun

  return (
    <button
      className="theme-toggle"
      type="button"
      aria-label="Giao diện tối"
      aria-pressed={isDark}
      onClick={() => onChange(isDark ? 'light' : 'dark')}
    >
      <Icon aria-hidden="true" size={18} />
      <span className="hidden sm:inline">Giao diện tối</span>
    </button>
  )
}
