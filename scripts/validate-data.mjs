import { error, log } from 'node:console'
import { isDeepStrictEqual } from 'node:util'
import process from 'node:process'
import categories from '../data/categories.json' with { type: 'json' }
import vocabulary from '../data/vocabulary.json' with { type: 'json' }
import aiExample from '../docs/ai-example.json' with { type: 'json' }
import schemaDocument from '../docs/ai-vocabulary.schema.json' with { type: 'json' }
import { hasPrivateText } from '../src/domain/aiPrivacy.ts'
import { aiExchangeSchema, aiJsonSchema, bundledVocabularySchema } from '../src/domain/vocabulary.ts'
import { vocabularyDuplicateKey } from '../src/domain/vocabularyIdentity.ts'

const problems = []
const result = bundledVocabularySchema.safeParse({ vocabulary, categories })
if (result.success) {
  const seen = new Map()
  for (const entry of result.data.vocabulary.entries) {
    const key = vocabularyDuplicateKey(entry)
    const existing = seen.get(key)
    if (existing) problems.push(`Trùng chữ, cách đọc và nghĩa · ${existing}, ${entry.id}`)
    else seen.set(key, entry.id)
    if (hasPrivateText(entry)) problems.push(`Có dấu hiệu dữ liệu riêng tư ở mục ${entry.id}.`)
  }
  if (hasPrivateText(result.data.categories)) problems.push('Có dấu hiệu dữ liệu riêng tư trong danh mục.')
} else {
  for (const issue of result.error.issues) problems.push(`${issue.path.join('.')}: ${issue.message}`)
}

if (!aiExchangeSchema.safeParse(aiExample).success || hasPrivateText(aiExample)) problems.push('Ví dụ JSON AI không hợp lệ.')
if (!isDeepStrictEqual(schemaDocument, aiJsonSchema())) problems.push('JSON Schema AI cần cập nhật. Chạy npm run schema:ai.')

if (problems.length) {
  for (const problem of problems) error(problem)
  process.exitCode = 1
} else {
  log(`JSON hợp lệ · ${vocabulary.entries.length} từ · ${categories.departments.length} phòng ban · ${categories.topics.length} chủ đề · hợp đồng AI khớp schema`)
}
