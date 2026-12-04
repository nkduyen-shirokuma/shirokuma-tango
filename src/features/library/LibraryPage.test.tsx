import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router'
import { describe, expect, it, vi } from 'vitest'
import { WorkspaceContext } from '../../app/workspaceContext'
import { emptyWorkspace, type Workspace } from '../../domain/workspace'
import { LibraryPage } from './LibraryPage'

const fixtures = vi.hoisted(() => ({
  bundledVocabulary: {
    status: 'ok',
    vocabulary: { schemaVersion: 1, entries: [] },
    categories: { schemaVersion: 1, departments: [{ id: 'ems', nameVi: 'EMS' }], topics: [] },
  },

}))

vi.mock('../../domain/bundledVocabulary', () => ({
  bundledVocabulary: fixtures.bundledVocabulary,
}))
function renderLibrary(url = '/thu-vien', value: Workspace = emptyWorkspace()) {
  return renderToStaticMarkup(
    <WorkspaceContext.Provider value={{ snapshot: { status: 'ok', value, migrated: false }, update: vi.fn() }}>
      <MemoryRouter initialEntries={[url]}><LibraryPage showFurigana /></MemoryRouter>
    </WorkspaceContext.Provider>,
  )
}

describe('LibraryPage', () => {
  it('renders useful empty states with and without a department filter', () => {
    fixtures.bundledVocabulary.status = 'ok'
    expect(renderLibrary()).toContain('Thư viện chưa có từ vựng')
    expect(renderLibrary('/thu-vien?department=ems')).toContain('Không có từ phù hợp')
  })

  it('preserves access to personal vocabulary when the standard dataset is invalid', () => {
    fixtures.bundledVocabulary.status = 'invalid'
    const html = renderLibrary('/thu-vien', { ...emptyWorkspace(), personal: [
      { id: 'user-note', term: 'メモ', reading: 'めも', sinoVietnamese: null, meaningVi: 'Ghi chú' },
    ] })
    expect(html).toContain('Không đọc được bộ từ vựng chuẩn')
    expect(html).toContain('1 từ · 0 từ chuẩn · 1 từ cá nhân')
    expect(html).toContain('class="full-reading">めも')
    expect(html).toContain('Âm Hán Việt')
    expect(html).toContain('Ghi chú')
  })
})
