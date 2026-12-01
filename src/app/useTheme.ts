import { useLayoutEffect, useState } from 'react'
import { readTheme, saveTheme, type Theme } from '../storage/theme'

function getInitialTheme(): Theme {
  try {
    return readTheme(window.localStorage)
  } catch {
    return 'light'
  }
}

export function useTheme() {
  const [theme, setTheme] = useState(getInitialTheme)
  const [hasSaveError, setHasSaveError] = useState(false)

  useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme
  }, [theme])

  function changeTheme(nextTheme: Theme) {
    setTheme(nextTheme)

    try {
      setHasSaveError(!saveTheme(window.localStorage, nextTheme))
    } catch {
      setHasSaveError(true)
    }
  }

  return { theme, changeTheme, hasSaveError }
}
