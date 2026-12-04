import categories from '../../data/categories.json'
import vocabulary from '../../data/vocabulary.json'
import { bundledVocabularySchema, catalogSchema, schemaVersion } from './vocabulary'

export function loadBundledVocabulary(vocabularyData: unknown, categoryData: unknown) {
  const loaded = bundledVocabularySchema.safeParse({ vocabulary: vocabularyData, categories: categoryData })
  if (loaded.success) return { ...loaded.data, status: 'ok' as const }

  const catalog = catalogSchema.safeParse(categoryData)
  return {
    status: 'invalid' as const,
    vocabulary: { schemaVersion, entries: [] },
    categories: catalog.success ? catalog.data : { schemaVersion, departments: [], topics: [] },
  }
}

export const bundledVocabulary = loadBundledVocabulary(vocabulary, categories)
