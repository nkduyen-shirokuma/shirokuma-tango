import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router'
import { expect, it, vi } from 'vitest'
import { WorkspaceContext } from '../../app/workspaceContext'
import { defaultAiPreferences } from '../../domain/aiPreferences'
import { stageAiBatch, storeAiBatch } from '../../domain/aiInbox'
import { emptyWorkspace } from '../../domain/workspace'
import { AiPage } from './AiPage'

it('renders AI vocabulary and metadata as inert text', () => {
  const workspace = emptyWorkspace()
  const batch = stageAiBatch(JSON.stringify({ schemaVersion: 1, entries: [{
    id: 'user-escaped', term: '確認<script>', reading: 'かくにん', sinoVietnamese: 'Xác nhận',
    meaningVi: '<img src=x onerror=alert(1)>',
  }] }), workspace, { bundled: [], categories: { departments: [], topics: [] } }, defaultAiPreferences, 'batch-test', new Date())
  const html = renderToStaticMarkup(<MemoryRouter><WorkspaceContext.Provider value={{
    snapshot: { status: 'ok', value: storeAiBatch(workspace, batch), migrated: false }, update: vi.fn(),
  }}><AiPage /></WorkspaceContext.Provider></MemoryRouter>)
  expect(html).toContain('&lt;script&gt;')
  expect(html).toContain('&lt;img src=x onerror=alert(1)&gt;')
  expect(html).not.toContain('<script>')
  expect(html).not.toContain('<img src=x')
  expect(html).toContain('Thủ công')
})
