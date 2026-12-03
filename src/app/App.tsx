import { lazy, Suspense } from 'react'
import { HashRouter, Link, Route, Routes } from 'react-router'
import { PageHeading } from '../components/PageHeading'
import { DashboardPage } from '../features/dashboard/DashboardPage'
import { AppLayout } from './AppLayout'
import { pages } from './routes'
import { useFuriganaPreference } from './useFuriganaPreference'
import { WorkspaceProvider } from './WorkspaceProvider'
import { useTheme } from './useTheme'

const AiPage = lazy(() =>
  import('../features/ai/AiPage').then(({ AiPage }) => ({ default: AiPage })),
)
const SettingsPage = lazy(() =>
  import('../features/settings/SettingsPage').then(({ SettingsPage }) => ({ default: SettingsPage })),
)
const LibraryPage = lazy(() =>
  import('../features/library/LibraryPage').then(({ LibraryPage }) => ({ default: LibraryPage })),
)
const DepartmentsPage = lazy(() =>
  import('../features/departments/DepartmentsPage').then(({ DepartmentsPage }) => ({ default: DepartmentsPage })),
)

const FlashcardsPage = lazy(() =>
  import('../features/flashcards/FlashcardsPage').then(({ FlashcardsPage }) => ({ default: FlashcardsPage })),
)

const PersonalVocabularyPage = lazy(() =>
  import('../features/personal/PersonalVocabularyPage').then(({ PersonalVocabularyPage }) => ({ default: PersonalVocabularyPage })),
)
const StatisticsPage = lazy(() =>
  import('../features/statistics/StatisticsPage').then(({ StatisticsPage }) => ({ default: StatisticsPage })),
)

export function App() {
  return <WorkspaceProvider><AppRoutes /></WorkspaceProvider>
}

function AppRoutes() {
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
          {[pages.flashcards, pages.review].map(({ path }) => (
            <Route key={path} path={path} element={
              <Suspense fallback={<p role="status">Đang tải bộ thẻ…</p>}>
                <FlashcardsPage key={path} showFurigana={showFurigana} review={path === pages.review.path} />
              </Suspense>
            } />
          ))}
          <Route path={pages.add.path} element={
            <Suspense fallback={<p role="status">Đang tải biểu mẫu…</p>}><PersonalVocabularyPage /></Suspense>
          } />
          <Route path={pages.statistics.path} element={
            <Suspense fallback={<p role="status">Đang tải thống kê…</p>}><StatisticsPage /></Suspense>
          } />
          <Route path={pages.ai.path} element={
            <Suspense fallback={<p role="status">Đang mở tích hợp AI…</p>}><AiPage /></Suspense>
          } />
          <Route
            path={pages.settings.path}
            element={
              <Suspense fallback={<p role="status">Đang tải cài đặt…</p>}>
                <SettingsPage
                  theme={theme}
                  onThemeChange={changeTheme}
                  showFurigana={showFurigana}
                  onFuriganaChange={changeFurigana}
                  hasFuriganaSaveError={hasFuriganaSaveError}
                />
              </Suspense>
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
