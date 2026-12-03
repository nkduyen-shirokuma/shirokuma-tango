import type { VocabularyEntry } from '../domain/vocabulary'

export function JapaneseTerm({ entry: { term, reading }, showFurigana }: {
  entry: Pick<VocabularyEntry, 'term' | 'reading'>
  showFurigana: boolean
}) {
  if (!showFurigana || !reading) return <span lang="ja">{term}</span>

  const aligned = /^(\p{Script=Han})(\p{Script=Hiragana}*)$/u.exec(term)
  if (aligned && reading.endsWith(aligned[2]) && reading.length > aligned[2].length) {
    return (
      <span lang="ja">
        <ruby>{aligned[1]}<rt>{reading.slice(0, reading.length - aligned[2].length)}</rt></ruby>
        {aligned[2]}
      </span>
    )
  }

  return <span lang="ja">{term}<span className="full-reading">{reading}</span></span>
}
