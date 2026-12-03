import { Snowflake } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router'
import { ThemeToggle } from '../components/ThemeToggle'
import type { Theme } from '../storage/theme'
import { navigation, pages } from './routes'

interface AppLayoutProps {
  theme: Theme
  onThemeChange: (theme: Theme) => void
  hasSaveError: boolean
}

export function AppLayout({ theme, onThemeChange, hasSaveError }: AppLayoutProps) {
  const { pathname } = useLocation()
  const previousPath = useRef(pathname)
  const main = useRef<HTMLElement>(null)

  useEffect(() => {
    const title = Object.values(pages).find((page) => page.path === pathname)?.label ?? 'Không tìm thấy trang'
    document.title = `${title} | Shirokuma Tango`

    if (previousPath.current !== pathname) {
      previousPath.current = pathname
      main.current?.focus()
      window.scrollTo(0, 0)
    }
  }, [pathname])

  return (
    <div className="app-shell">
      <a
        className="skip-link"
        href="#main-content"
        onClick={(event) => {
          event.preventDefault()
          main.current?.focus()
        }}
      >
        Chuyển đến nội dung
      </a>

      <div className="app-brand">
        <Link className="brand-link" to={pages.dashboard.path}>
          <span className="brand-mark"><Snowflake size={23} aria-hidden="true" /></span>
          <span className="min-w-0">
            <span className="brand-name">Shirokuma Tango</span>
            <span className="brand-japanese" lang="ja">しろくま単語帳</span>
          </span>
        </Link>
      </div>

      <header className="app-toolbar">
        <ThemeToggle theme={theme} onChange={onThemeChange} />
      </header>

      <nav className="app-navigation" aria-label="Điều hướng chính">
        {navigation.map(({ path, label, icon: Icon }) => (
          <NavLink className="navigation-link" end to={path} key={path}>
            <Icon size={20} aria-hidden="true" />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <main className="main-content" id="main-content" ref={main} tabIndex={-1}>
        {hasSaveError && (
          <p className="save-notice" role="status">
            Trình duyệt không lưu được giao diện. Lựa chọn hiện tại có hiệu lực đến khi tải lại trang.
          </p>
        )}
        <Outlet />
      </main>
    </div>
  )
}
