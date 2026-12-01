import { useState } from 'react'
import { preferencesStore } from '../storage/stores'

function getInitialPreference() {
  const saved = preferencesStore.read()
  return saved.status === 'ok' ? saved.value.showFurigana : true
}

export function useFuriganaPreference() {
  const [showFurigana, setShowFurigana] = useState(getInitialPreference)
  const [hasFuriganaSaveError, setHasFuriganaSaveError] = useState(false)

  function changeFurigana(nextValue: boolean) {
    setShowFurigana(nextValue)
    setHasFuriganaSaveError(!preferencesStore.write({ showFurigana: nextValue }))
  }

  return { showFurigana, changeFurigana, hasFuriganaSaveError }
}
