import { URL } from 'node:url'
import { writeFileSync } from 'node:fs'
import { aiJsonSchema } from '../src/domain/vocabulary.ts'

writeFileSync(new URL('../docs/ai-vocabulary.schema.json', import.meta.url), JSON.stringify(aiJsonSchema(), null, 2) + '\n')
