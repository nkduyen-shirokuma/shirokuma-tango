export function normalizeVocabularySearch(value: string) {
  return value.normalize('NFKC').toLowerCase().replace(/đ/g, 'd')
    .replace(/\p{Script=Latin}\p{Mark}*/gu, (letter) => letter.normalize('NFD').replace(/\p{Mark}/gu, ''))
    .replace(/[ァ-ヶ]/gu, (kana) => String.fromCharCode(kana.charCodeAt(0) - 0x60))
    .trim().replace(/\s+/g, ' ')
}

export interface WordIdentity {
  term: string
  reading: string | null
  meaningVi: string
}

export function vocabularyFormKey(entry: WordIdentity) {
  const normalize = (text: string) => text.normalize('NFKC').toLowerCase()
    .replace(/[ァ-ヶ]/gu, (kana) => String.fromCharCode(kana.charCodeAt(0) - 0x60))
    .replace(/\s+/gu, '')
  return JSON.stringify([normalize(entry.term), normalize(entry.reading ?? '')])
}

export function vocabularyDuplicateKey(entry: WordIdentity) {
  return JSON.stringify([vocabularyFormKey(entry), normalizeVocabularySearch(entry.meaningVi)])
}
