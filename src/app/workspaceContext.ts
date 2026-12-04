import { createContext, useContext } from 'react'
import { workspaceStore, type WorkspaceRead } from '../storage/workspaceStore'

export const WorkspaceContext = createContext<{
  snapshot: WorkspaceRead
  update: typeof workspaceStore.update
} | null>(null)

export function useWorkspace() {
  const context = useContext(WorkspaceContext)
  if (!context) throw new Error('Thiếu bộ lưu trữ cục bộ.')
  return context
}
