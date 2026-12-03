import { useState } from 'react'
import { useWorkspace } from './workspaceContext'

export function useFuriganaPreference() {
  const { snapshot, update } = useWorkspace()
  const [unsaved, setUnsaved] = useState<boolean | null>(null)
  function changeFurigana(showFurigana: boolean) {
    const result = update((value) => ({ ...value, preferences: { ...value.preferences, showFurigana } }))
    setUnsaved(result.ok ? null : showFurigana)
  }
  return { showFurigana: unsaved ?? snapshot.value.preferences.showFurigana, changeFurigana, hasFuriganaSaveError: unsaved !== null }
}
