import { bundledVocabulary } from '../domain/bundledVocabulary'
import { effectiveCategories, effectiveVocabulary } from '../domain/workspace'
import { useWorkspace } from './workspaceContext'

export function useCatalog() {
  const { snapshot: { value } } = useWorkspace()
  return {
    entries: effectiveVocabulary(bundledVocabulary.vocabulary.entries, value),
    categories: effectiveCategories(bundledVocabulary.categories, value),
    status: bundledVocabulary.status,
  }
}
