import categories from '../../data/categories.json'
import vocabulary from '../../data/vocabulary.json'
import { bundledVocabularySchema } from './vocabulary'

export const bundledVocabulary = bundledVocabularySchema.parse({ vocabulary, categories })
