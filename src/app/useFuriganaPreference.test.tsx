import { renderToStaticMarkup } from 'react-dom/server'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { WorkspaceProvider } from './WorkspaceProvider'
import { useFuriganaPreference } from './useFuriganaPreference'
import { workspaceStore } from '../storage/workspaceStore'

function PreferenceProbe() {
  return <p>{String(useFuriganaPreference().showFurigana)}</p>
}

function renderPreference() {
  return renderToStaticMarkup(<WorkspaceProvider><PreferenceProbe /></WorkspaceProvider>)
}

afterEach(() => vi.unstubAllGlobals())

describe('global furigana preference', () => {
  it('defaults to on and preserves an existing off setting through migration and reload', () => {
    const saved = new Map<string, string>()
    vi.stubGlobal('window', { localStorage: {
      getItem: (key: string) => saved.get(key) ?? null,
      setItem: (key: string, value: string) => { saved.set(key, value) },
    } })
    expect(renderPreference()).toEqual('<p>true</p>')
    saved.set('shirokuma-tango:preferences', '{"schemaVersion":1,"data":{"showFurigana":false}}')
    expect(renderPreference()).toEqual('<p>false</p>')
    expect(workspaceStore.update((workspace) => workspace).ok).toBe(true)
    expect(renderPreference()).toEqual('<p>false</p>')
  })
})
