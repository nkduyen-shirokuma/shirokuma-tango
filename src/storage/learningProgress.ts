import { getLearningStatus, type Grade } from '../domain/learning'
import { recordReview } from '../domain/scheduling'
import type { Workspace } from '../domain/workspace'

export function updateLearningProgress(workspace: Workspace, id: string, action: Grade | 'toggle-favorite', now: Date) {
  if (action !== 'toggle-favorite') return recordReview(workspace, id, action, now)

  return { ...workspace, progress: { ...workspace.progress, [id]: {
    ...workspace.progress[id], status: getLearningStatus(workspace.progress, id),
    favorite: !workspace.progress[id]?.favorite,
  } } }
}
