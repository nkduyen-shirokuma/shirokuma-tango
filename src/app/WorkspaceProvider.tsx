import { useEffect, useState, type ReactNode } from 'react'
import { workspaceKey, workspaceStore } from '../storage/workspaceStore'
import { WorkspaceContext } from './workspaceContext'

export function WorkspaceProvider({ children }: { children: ReactNode }) {
  const [snapshot, setSnapshot] = useState(workspaceStore.read)

  useEffect(() => {
    function refresh(event: StorageEvent) {
      if (!event.key || event.key === workspaceKey) setSnapshot(workspaceStore.read())
    }
    window.addEventListener('storage', refresh)
    return () => window.removeEventListener('storage', refresh)
  }, [])

  const update: typeof workspaceStore.update = (transform, expected) => {
    const result = workspaceStore.update(transform, expected)
    if (result.ok) setSnapshot({ status: 'ok', value: result.value, migrated: false })
    else setSnapshot(workspaceStore.read())
    return result
  }

  return <WorkspaceContext.Provider value={{ snapshot, update }}>{children}</WorkspaceContext.Provider>
}
