import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { JapaneseTerm } from './JapaneseTerm'

describe('JapaneseTerm', () => {
  it('annotates a single kanji when the kana suffix matches', () => {
    expect(renderToStaticMarkup(<JapaneseTerm entry={{ term: '使う', reading: 'つかう' }} showFurigana />))
      .toContain('<ruby>使<rt>つか</rt></ruby>う')
  })

  it('shows the full reading separately when alignment is unavailable', () => {
    const entry = { term: '対応', reading: 'たいおう' }
    expect(renderToStaticMarkup(<JapaneseTerm entry={entry} showFurigana />))
      .toContain('<span class="full-reading">たいおう</span>')
    expect(renderToStaticMarkup(<JapaneseTerm entry={entry} showFurigana={false} />))
      .toEqual('<span lang="ja">対応</span>')
    expect(renderToStaticMarkup(<JapaneseTerm entry={{ ...entry, reading: null }} showFurigana />))
      .toEqual('<span lang="ja">対応</span>')
  })
})
