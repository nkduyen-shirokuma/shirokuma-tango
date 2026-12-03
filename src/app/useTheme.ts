import { useLayoutEffect, useState } from 'react'
import type { Theme } from '../storage/theme'
import { useWorkspace } from './workspaceContext'

export function useTheme() {
  const { snapshot, update } = useWorkspace()
  const [unsaved, setUnsaved] = useState<Theme | null>(null)
  const theme = unsaved ?? snapshot.value.preferences.theme

  useLayoutEffect(() => { document.documentElement.dataset.theme = theme }, [theme])

  function changeTheme(theme: Theme) {
    const result = update((value) => ({ ...value, preferences: { ...value.preferences, theme } }))
    setUnsaved(result.ok ? null : theme)
  }
  return { theme, changeTheme, hasSaveError: unsaved !== null }
}
