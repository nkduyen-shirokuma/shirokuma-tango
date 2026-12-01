import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router'
import { describe, expect, it, vi } from 'vitest'
import { LibraryPage } from './LibraryPage'

const fixtures = vi.hoisted(() => ({
  bundledVocabulary: {
    status: 'ok',
    vocabulary: { schemaVersion: 1, entries: [] },
    categories: { schemaVersion: 1, departments: [{ id: 'ems', nameVi: 'EMS' }], topics: [] },
  },
  personalRead: vi.fn(),
}))

vi.mock('../../domain/bundledVocabulary', () => ({
  bundledVocabulary: fixtures.bundledVocabulary,
}))
vi.mock('../../storage/stores', () => ({
  personalVocabularyStore: { read: fixtures.personalRead },
}))

function renderLibrary(url = '/thu-vien') {
  return renderToStaticMarkup(
    <MemoryRouter initialEntries={[url]}><LibraryPage showFurigana /></MemoryRouter>,
  )
}

describe('LibraryPage', () => {
  it('renders useful empty states with and without a department filter', () => {
    fixtures.bundledVocabulary.status = 'ok'
    fixtures.personalRead.mockReturnValue({ status: 'missing' })
    expect(renderLibrary()).toContain('Thư viện chưa có từ vựng')
    expect(renderLibrary('/thu-vien?department=ems')).toContain('Không có từ phù hợp')
  })

  it('preserves access to personal vocabulary when the standard dataset is invalid', () => {
    fixtures.bundledVocabulary.status = 'invalid'
    fixtures.personalRead.mockReturnValue({
      status: 'ok',
      value: [{
        id: 'user-note', term: 'メモ', reading: 'めも', sinoVietnamese: null, meaningVi: 'Ghi chú',
      }],
    })
    const html = renderLibrary()
    expect(html).toContain('Không đọc được bộ từ vựng chuẩn')
    expect(html).toContain('1 từ · 0 từ chuẩn · 1 từ cá nhân')
    expect(html).toContain('<ruby>メモ<rt>めも</rt></ruby>')
    expect(html).toContain('Âm Hán Việt')
    expect(html).toContain('Ghi chú')
  })
})
