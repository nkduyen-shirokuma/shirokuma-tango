import { HashRouter, Link, Route, Routes } from 'react-router'
import { EmptyState } from '../components/EmptyState'
import { PageHeading } from '../components/PageHeading'
import { DashboardPage } from '../features/dashboard/DashboardPage'
import { DepartmentsPage } from '../features/departments/DepartmentsPage'
import { FlashcardsPage } from '../features/flashcards/FlashcardsPage'
import { LibraryPage } from '../features/library/LibraryPage'
import { SettingsPage } from '../features/settings/SettingsPage'
import { AppLayout } from './AppLayout'
import { pages } from './routes'
import { useFuriganaPreference } from './useFuriganaPreference'
import { useTheme } from './useTheme'

const plannedPages = [
  { ...pages.review, title: 'Chưa có buổi ôn tập', description: 'Các từ cần ôn sẽ xuất hiện ở đây khi có tiến độ học.' },
  { ...pages.add, title: 'Chưa mở biểu mẫu thêm từ', description: 'Bạn sẽ có thể lưu từ mới vào bộ từ vựng cá nhân.' },
  { ...pages.statistics, title: 'Chưa có thống kê', description: 'Tiến độ học sẽ được tổng hợp khi bạn bắt đầu ôn tập.' },
]

export function App() {
  const { theme, changeTheme, hasSaveError } = useTheme()

  const { showFurigana, changeFurigana, hasFuriganaSaveError } = useFuriganaPreference()

  return (
    <HashRouter>
      <Routes>
        <Route element={<AppLayout theme={theme} onThemeChange={changeTheme} hasSaveError={hasSaveError} />}>
          <Route index element={<DashboardPage />} />
          <Route path={pages.library.path} element={<LibraryPage showFurigana={showFurigana} />} />
          <Route path={pages.departments.path} element={<DepartmentsPage />} />
          <Route path={pages.flashcards.path} element={<FlashcardsPage />} />
          {plannedPages.map(({ path, label, icon, title, description }) => (
            <Route
              key={path}
              path={path}
              element={
                <>
                  <PageHeading title={label} />
                  <EmptyState icon={icon} title={title} description={description} />
                </>
              }
            />
          ))}
          <Route
            path={pages.settings.path}
            element={
              <SettingsPage
                theme={theme}
                onThemeChange={changeTheme}
                showFurigana={showFurigana}
                onFuriganaChange={changeFurigana}
                hasFuriganaSaveError={hasFuriganaSaveError}
              />
            }
          />
          <Route
            path="*"
            element={
              <>
                <PageHeading title="Không tìm thấy trang" description="Đường dẫn này không có trong ứng dụng." />
                <Link className="action-link" to={pages.dashboard.path}>Về tổng quan</Link>
              </>
            }
          />
        </Route>
      </Routes>
    </HashRouter>
  )
}
