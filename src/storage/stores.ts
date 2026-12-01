import { z } from 'zod'
import { learningProgressSchema, personalVocabularySchema } from '../domain/vocabulary'
import { createLocalStore } from './localStore'

export const personalVocabularyStore = createLocalStore('personal-vocabulary', personalVocabularySchema)
export const learningProgressStore = createLocalStore('learning-progress', learningProgressSchema)

const preferencesSchema = z.strictObject({ showFurigana: z.boolean() })

export const preferencesStore = createLocalStore('preferences', preferencesSchema)
