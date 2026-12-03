import { useState, type FormEvent } from 'react'
import type { Categories } from '../../domain/workspace'
import { vocabularyEntrySchema, type VocabularyEntry } from '../../domain/vocabulary'
import { validateVocabularyReferences } from '../../domain/vocabularyTransfer'

const optionalFields = [
  ['partOfSpeech', 'Từ loại'], ['usageNotes', 'Ghi chú cách dùng'], ['personalNotes', 'Ghi chú cá nhân'],
  ['additionalMeaningsVi', 'Nghĩa khác'], ['synonyms', 'Đồng nghĩa'], ['antonyms', 'Trái nghĩa'],
  ['relatedExpressions', 'Cụm từ liên quan'], ['tags', 'Nhãn'],
] as const

function lines(value: string) {
  return value.split('\n').map((line) => line.trim()).filter(Boolean)
}

export function VocabularyEditor({ entry, categories, onSave }: {
  entry?: VocabularyEntry
  categories: Categories
  onSave: (entry: VocabularyEntry) => string | undefined
}) {
  const [errors, setErrors] = useState<string[]>([])
  const source = entry?.sourceRefs?.[0]

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const field = (name: string) => String(form.get(name) ?? '').trim()
    const optional = (name: string) => field(name) || undefined
    const list = (name: string) => lines(field(name))
    const optionalList = (name: string) => list(name).length ? list(name) : undefined
    const ja = list('examplesJa')
    const vi = list('examplesVi')
    if (ja.length !== vi.length) {
      setErrors(['Số dòng ví dụ tiếng Nhật và bản dịch tiếng Việt phải bằng nhau.'])
      return
    }
    const sourceKind = field('sourceKind')
    const sourceLabel = field('sourceLabel')
    const sourceRefs = sourceKind === source?.kind && sourceLabel === source?.label ? entry?.sourceRefs
      : sourceKind ? [{ kind: sourceKind, label: sourceLabel || 'Nguồn do người học ghi' }, ...(entry?.sourceRefs?.slice(1) ?? [])] : undefined
    const parsed = vocabularyEntrySchema.safeParse({
      ...entry, id: entry?.id ?? 'user-draft',
      term: field('term'), reading: field('reading') || null,
      sinoVietnamese: field('sinoVietnamese') || null, meaningVi: field('meaningVi'),
      partOfSpeech: optional('partOfSpeech'), usageNotes: optional('usageNotes'), personalNotes: optional('personalNotes'),
      examples: ja.length ? ja.map((text, index) => ({ ja: text, vi: vi[index] })) : undefined,
      synonyms: optionalList('synonyms'), antonyms: optionalList('antonyms'),
      relatedExpressions: optionalList('relatedExpressions'), tags: optionalList('tags'),
      additionalMeaningsVi: optionalList('additionalMeaningsVi'),
      departmentIds: form.getAll('departmentIds').map(String), topicIds: form.getAll('topicIds').map(String),
      difficulty: optional('difficulty'), priority: optional('priority'), sourceRefs,
    })
    if (!parsed.success) {
      const labels: Record<string, string> = {
        term: 'Chữ Nhật', reading: 'Hiragana', sinoVietnamese: 'Âm Hán Việt', meaningVi: 'Nghĩa tiếng Việt',
      }
      setErrors(parsed.error.issues.map(({ path, message }) => `${labels[String(path[0])] ?? 'Dữ liệu'} · ${message}`))
      return
    }
    const refs = validateVocabularyReferences(parsed.data, categories)
    if (refs.length) { setErrors(refs); return }
    const error = onSave(parsed.data)
    setErrors(error ? [error] : [])
  }

  return (
    <form className="surface workspace-panel" onSubmit={submit}>
      <h2 className="section-title">{entry ? 'Sửa mục từ' : 'Tạo mục từ cá nhân'}</h2>
      <div className="workspace-fields">
        <label>Chữ Nhật<input name="term" lang="ja" required defaultValue={entry?.term} /></label>
        <label>Hiragana<input name="reading" lang="ja" defaultValue={entry?.reading ?? ''} /></label>
        <label>Âm Hán Việt<input name="sinoVietnamese" defaultValue={entry?.sinoVietnamese ?? ''} /></label>
        <label>Nghĩa tiếng Việt<textarea name="meaningVi" required defaultValue={entry?.meaningVi} /></label>
      </div>
      <details className="workspace-details">
        <summary>Ví dụ, ghi chú và phân loại</summary>
        <div className="workspace-fields">
          <label>Ví dụ tiếng Nhật, mỗi câu một dòng<textarea name="examplesJa" lang="ja"
            defaultValue={entry?.examples?.map(({ ja }) => ja).join('\n')} /></label>
          <label>Bản dịch tương ứng, mỗi câu một dòng<textarea name="examplesVi"
            defaultValue={entry?.examples?.map(({ vi }) => vi).join('\n')} /></label>
          {optionalFields.map(([name, label]) => {
            const value = entry?.[name]
            return <label key={name}>{label}<textarea name={name}
              defaultValue={Array.isArray(value) ? value.join('\n') : value} /></label>
          })}
          <label>Phòng ban<select name="departmentIds" multiple defaultValue={entry?.departmentIds ?? []}>
            {categories.departments.map(({ id, nameVi }) => <option key={id} value={id}>{nameVi}</option>)}
          </select></label>
          <label>Chủ đề<select name="topicIds" multiple defaultValue={entry?.topicIds ?? []}>
            {categories.topics.map(({ id, nameVi }) => <option key={id} value={id}>{nameVi}</option>)}
          </select></label>
          <label>Độ khó<select name="difficulty" defaultValue={entry?.difficulty ?? ''}>
            <option value="">Chưa chọn</option><option value="basic">Cơ bản</option><option value="intermediate">Trung cấp</option><option value="advanced">Nâng cao</option>
          </select></label>
          <label>Mức ưu tiên<select name="priority" defaultValue={entry?.priority ?? ''}>
            <option value="">Chưa chọn</option><option value="low">Thấp</option><option value="normal">Thường</option><option value="high">Cao</option>
          </select></label>
          <label>Loại nguồn<select name="sourceKind" defaultValue={source?.kind ?? ''}>
            <option value="">Chưa chọn</option><option value="personal">Cá nhân</option><option value="public">Công khai</option><option value="sample">Ví dụ mẫu</option>
          </select></label>
          <label>Tên nguồn<input name="sourceLabel" defaultValue={source?.label} /></label>
        </div>
      </details>
      {errors.length > 0 && <ul className="save-notice" role="alert">{errors.map((error, index) => <li key={index}>{error}</li>)}</ul>}
      <button className="action-link" type="submit">Lưu mục từ</button>
    </form>
  )
}
