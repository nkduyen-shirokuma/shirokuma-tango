import { useState } from 'react'
import type { Grade } from '../domain/learning'
import { updateLearningProgress } from '../storage/learningProgress'
import { useWorkspace } from './workspaceContext'

export function useLearningProgress() {
  const { snapshot, update: persist } = useWorkspace()
  const [saveFailed, setSaveFailed] = useState(false)

  function update(id: string, action: Grade | 'toggle-favorite') {
    const now = new Date()
    const result = persist((workspace) => updateLearningProgress(workspace, id, action, now))
    setSaveFailed(!result.ok)
    return result.ok
  }

  return { progress: snapshot.value.progress, progressUnavailable: snapshot.status !== 'ok', saveFailed, update }
}
