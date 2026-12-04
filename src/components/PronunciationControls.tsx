import { useWorkspace } from '../app/workspaceContext'
import { useEffect, useRef, useState } from 'react'

let playing: SpeechSynthesisUtterance | null = null

function chooseJapaneseVoice(voices: SpeechSynthesisVoice[]) {
  const japanese = voices.filter(({ lang }) => /^ja(?:[-_]|$)/i.test(lang))
  const standard = japanese.filter(({ lang }) => /^ja[-_]jp$/i.test(lang))
  return standard.find(({ localService }) => localService) ?? standard[0]
    ?? japanese.find(({ localService }) => localService) ?? japanese[0]
}

export function PronunciationControls({ term }: { term: string }) {
  const slow = useWorkspace().snapshot.value.preferences.pronunciationSpeed === 'slow'
  const [feedback, setFeedback] = useState('')
  const active = useRef<SpeechSynthesisUtterance | null>(null)

  useEffect(() => () => {
    if (active.current) {
      active.current.onend = null
      active.current.onerror = null
      if (playing === active.current) {
        window.speechSynthesis?.cancel()
        playing = null
      }
      active.current = null
    }
  }, [])

  function play(rate: number) {
    const synthesis = window.speechSynthesis
    if (!synthesis || typeof SpeechSynthesisUtterance === 'undefined') {
      setFeedback('Trình duyệt này chưa hỗ trợ phát âm.')
      return
    }
    const voice = chooseJapaneseVoice(synthesis.getVoices())
    if (!voice) {
      setFeedback('Chưa có giọng tiếng Nhật. Hãy kiểm tra cài đặt giọng nói của thiết bị hoặc thử lại.')
      return
    }
    const utterance = new SpeechSynthesisUtterance(term)
    utterance.voice = voice
    utterance.lang = 'ja-JP'
    utterance.rate = rate
    function done() {
      if (active.current === utterance) active.current = null
      if (playing === utterance) playing = null
    }
    utterance.onend = done
    utterance.onerror = ({ error }) => {
      if (active.current !== utterance) return
      done()
      if (error !== 'interrupted' && error !== 'canceled') setFeedback('Không phát được âm thanh. Hãy thử lại.')
    }
    active.current = utterance
    playing = utterance
    setFeedback('')
    try {
      synthesis.cancel()
      synthesis.speak(utterance)
    } catch {
      done()
      setFeedback('Không phát được âm thanh. Hãy thử lại.')
    }
  }

  return (
    <div className="pronunciation-controls">
      <div className="learning-actions" role="group" aria-label="Phát âm tiếng Nhật">
        <button type="button" className="secondary-action" onClick={() => play(slow ? 0.75 : 1)}>Nghe phát âm</button>
        <button type="button" className="secondary-action" onClick={() => play(slow ? 1 : 0.75)}>{slow ? 'Nghe thường' : 'Nghe chậm'}</button>
      </div>
      {feedback && <p className="learning-note" role="status">{feedback}</p>}
    </div>
  )
}
