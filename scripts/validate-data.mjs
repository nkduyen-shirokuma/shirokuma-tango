import { error, log } from 'node:console'
import process from 'node:process'
import categories from '../data/categories.json' with { type: 'json' }
import vocabulary from '../data/vocabulary.json' with { type: 'json' }
import { bundledVocabularySchema } from '../src/domain/vocabulary.ts'

const result = bundledVocabularySchema.safeParse({ vocabulary, categories })
if (result.success) {
  const { departments, topics } = result.data.categories
  log(`JSON hợp lệ · ${result.data.vocabulary.entries.length} từ · ${departments.length} phòng ban · ${topics.length} chủ đề`)
} else {
  for (const issue of result.error.issues) error(`${issue.path.join('.')}: ${issue.message}`)
  process.exitCode = 1
}
