import { z } from 'zod'
import { learningProgressSchema, personalVocabularySchema } from '../domain/vocabulary'
import { createLocalStore } from './localStore'

export function createLegacyStores(getStorage: () => Pick<Storage, 'getItem' | 'setItem'>) {
  return {
    personal: createLocalStore('personal-vocabulary', personalVocabularySchema, getStorage),
    progress: createLocalStore('learning-progress', learningProgressSchema, getStorage),
    preferences: createLocalStore('preferences', z.strictObject({ showFurigana: z.boolean() }), getStorage),
  }
}
