import { z } from 'zod'
import { aiProviderSchema, vocabularyIdSchema } from './vocabulary'

export const aiTasks = {
  'extract-text': 'Trích từ từ văn bản tiếng Nhật',
  'extract-conversation': 'Trích từ từ hội thoại công sở',
  'extract-training': 'Trích từ từ tài liệu đào tạo được phép',
  'generate-topic': 'Tạo từ theo chủ đề',
  'review-entries': 'Rà soát các mục từ hiện có',
  'correct-reading': 'Sửa cách đọc tiếng Nhật',
  'correct-sino': 'Sửa âm Hán Việt',
  'improve-meaning': 'Cải thiện nghĩa tiếng Việt',
  'make-examples': 'Tạo câu ví dụ',
  'suggest-relations': 'Gợi ý đồng nghĩa và trái nghĩa',
  'review-material': 'Tạo nội dung luyện ôn',
} as const

export const aiProviders = {
  chatgpt: 'ChatGPT', claude: 'Claude', dot: 'ChatGPT Dot', codex: 'Codex', other: 'Trợ lý khác',
} as const
const optionalId = z.union([z.literal(''), vocabularyIdSchema])
export const aiPreferencesSchema = z.strictObject({
  provider: aiProviderSchema,
  task: z.enum(Object.keys(aiTasks) as (keyof typeof aiTasks)[]),
  department: optionalId,
  topic: optionalId,
  level: z.enum(['N5', 'N4', 'N4 đến dưới N3', 'N3', 'N2', 'N1']),
  difficulty: z.enum(['', 'basic', 'intermediate', 'advanced']),
  priority: z.enum(['', 'low', 'normal', 'high']),
  count: z.number().int().min(1).max(200),
})
export type AiPreferences = z.infer<typeof aiPreferencesSchema>
export const defaultAiPreferences: AiPreferences = {
  provider: 'chatgpt', task: 'extract-text', department: '', topic: '', level: 'N4 đến dưới N3',
  difficulty: '', priority: '', count: 12,
}
