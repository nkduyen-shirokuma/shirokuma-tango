import { lazy, Suspense } from 'react'
import { HashRouter, Link, Route, Routes } from 'react-router'
import { EmptyState } from '../components/EmptyState'
import { PageHeading } from '../components/PageHeading'
import { DashboardPage } from '../features/dashboard/DashboardPage'
import { FlashcardsPage } from '../features/flashcards/FlashcardsPage'
import { SettingsPage } from '../features/settings/SettingsPage'
import { AppLayout } from './AppLayout'
import { pages } from './routes'
import { useFuriganaPreference } from './useFuriganaPreference'
import { useTheme } from './useTheme'

const LibraryPage = lazy(() =>
  import('../features/library/LibraryPage').then(({ LibraryPage }) => ({ default: LibraryPage })),
)
const DepartmentsPage = lazy(() =>
  import('../features/departments/DepartmentsPage').then(({ DepartmentsPage }) => ({ default: DepartmentsPage })),
)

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
          <Route path={pages.library.path} element={
            <Suspense fallback={<p role="status">Đang tải từ vựng…</p>}>
              <LibraryPage showFurigana={showFurigana} />
            </Suspense>
          } />
          <Route path={pages.departments.path} element={
            <Suspense fallback={<p role="status">Đang tải danh mục…</p>}>
              <DepartmentsPage />
            </Suspense>
          } />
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
