import { useState, type ChangeEvent } from 'react'
import { useCatalog } from '../../app/useCatalog'
import { useWorkspace } from '../../app/workspaceContext'
import { bundledVocabulary } from '../../domain/bundledVocabulary'
import {
  applyImport, exportBackup, exportVocabulary, parseBackup, parseJson, previewImport,
  type ImportChoice, type ImportPreview,
} from '../../domain/vocabularyTransfer'
import { normalizeVocabularySearch } from '../../domain/vocabularyCatalog'
import { effectiveVocabulary, newPersonalId, type Workspace } from '../../domain/workspace'
import { downloadJson } from '../../storage/jsonDownload'

const template = {
  schemaVersion: 1,
  entries: [{
    id: 'user-kakunin-meeting', term: '確認事項', reading: 'かくにんじこう', sinoVietnamese: 'Xác nhận sự hạng',
    meaningVi: 'Những điểm cần xác nhận', topicIds: ['meetings'],
    examples: [{ ja: '会議の前に確認事項をまとめます。', vi: 'Tôi tổng hợp những điểm cần xác nhận trước cuộc họp.' }],
    sourceRefs: [{ kind: 'personal', label: 'Ví dụ tự soạn' }],
  }],
}

function ImportPanel() {
  const { snapshot, update } = useWorkspace()
  const { categories } = useCatalog()
  const [text, setText] = useState('')
  const [message, setMessage] = useState('')
  const [preview, setPreview] = useState<{ input: unknown; data: ImportPreview; expected: Workspace } | null>(null)
  const [choices, setChoices] = useState<Record<number, ImportChoice>>({})

  function setInput(value: string) {
    setText(value)
    setPreview(null)
    setChoices({})
    setMessage('')
  }

  function inspect() {
    try {
      const input = parseJson(text)
      setPreview({
        input, data: previewImport(input, snapshot.value, bundledVocabulary.vocabulary.entries, categories),
        expected: snapshot.value,
      })
      setChoices({})
      setMessage('')
    } catch (error) {
      setPreview(null)
      setMessage(error instanceof Error ? error.message : 'Không đọc được bản nhập.')
    }
  }

  async function loadFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    try { setInput(await file.text()) }
    catch { setMessage('Không đọc được tệp.'); setPreview(null) }
  }

  function apply() {
    if (!preview || !window.confirm('Áp dụng các lựa chọn trong bản xem trước?')) return
    const result = update((workspace) => applyImport(
      preview.input, choices, workspace, bundledVocabulary.vocabulary.entries, categories, newPersonalId,
    ), preview.expected)
    setMessage(result.ok ? 'Đã nhập dữ liệu.' : result.message)
    if (result.ok) setPreview(null)
  }

  const invalid = preview?.data.rows.filter(({ errors }) => errors.length).length ?? 0
  const existing = preview?.data.rows.filter(({ existing, errors }) => existing && !errors.length).length ?? 0

  return (
    <section className="surface workspace-panel">
      <h2 className="section-title">Nhập từ vựng JSON</h2>
      <label>Tải tệp từ vựng<input type="file" accept=".json,application/json" onChange={(event) => void loadFile(event)} /></label>
      <label>Nội dung JSON<textarea rows={5} spellCheck={false} value={text} onChange={(event) => setInput(event.target.value)} /></label>
      <div className="learning-actions">
        <button type="button" className="secondary-action" disabled={!text.trim()} onClick={inspect}>Xem trước bản nhập</button>
        <button type="button" className="secondary-action" onClick={() => downloadJson('mau-tu-vung.json', template)}>Tải mẫu JSON</button>
      </div>
      {message && <p role="status" className="save-notice">{message}</p>}
      {preview && (
        <>
          <p role="status">{preview.data.rows.length - invalid - existing} mới · {existing} đã có · {invalid} không hợp lệ · {preview.data.topics.length} chủ đề mới</p>
          {preview.data.errors.length > 0 && <ul className="save-notice" role="alert">{preview.data.errors.map((error, index) => <li key={index}>{error}</li>)}</ul>}
          <ol className="workspace-items transfer-preview">
            {preview.data.rows.map(({ index, entry, existing, errors }) => (
              <li key={index}>
                <div>
                  {index + 1}. {entry && <><span lang="ja">{entry.term}</span> · {entry.meaningVi}</>}
                  {errors.length > 0 && <p className="save-notice">{errors.join(' · ')}</p>}
                  {existing && <p className="learning-note">Đã có <span lang="ja">{existing.term}</span> · {existing.meaningVi}</p>}
                </div>
                {existing && <label>Xử lý dòng {index + 1}
                  <select value={choices[index] ?? 'skip'}
                    onChange={(event) => setChoices({ ...choices, [index]: event.target.value as ImportChoice })}>
                    <option value="skip">Bỏ qua</option><option value="merge">Hợp nhất thông tin</option>
                    {existing.id.startsWith('user-') && <option value="replace">Thay nội dung từ cá nhân</option>}
                    <option value="distinct">Giữ như nghĩa riêng</option>
                  </select>
                </label>}
              </li>
            ))}
          </ol>
          <button type="button" className="action-link"
            disabled={snapshot.status !== 'ok' || invalid > 0 || preview.data.errors.length > 0 || (!preview.data.rows.length && !preview.data.topics.length)}
            onClick={apply}>Áp dụng bản nhập</button>
        </>
      )}
    </section>
  )
}

function ExportPanel() {
  const { categories } = useCatalog()
  const { snapshot: { value } } = useWorkspace()
  const entries = effectiveVocabulary(bundledVocabulary.vocabulary.entries, value, true)
  const [mode, setMode] = useState('personal')
  const [selected, setSelected] = useState<string[]>([])
  const [query, setQuery] = useState('')
  const filtered = entries.filter(({ term, reading, meaningVi }) =>
    normalizeVocabularySearch(`${term} ${reading ?? ''} ${meaningVi}`).includes(normalizeVocabularySearch(query)))
  const output = mode === 'personal' ? value.personal
    : mode === 'favorites' ? entries.filter(({ id }) => value.progress[id]?.favorite)
    : mode === 'selected' ? entries.filter(({ id }) => selected.includes(id)) : entries

  return (
    <section className="surface workspace-panel">
      <h2 className="section-title">Xuất từ vựng JSON</h2>
      <label>Phạm vi xuất<select value={mode} onChange={(event) => setMode(event.target.value)}>
        <option value="personal">Từ cá nhân và đã nhập</option><option value="selected">Từ được chọn</option>
        <option value="favorites">Từ yêu thích</option><option value="all">Tất cả từ, kể cả từ ẩn</option>
      </select></label>
      {mode === 'selected' && (
        <>
          <label>Lọc danh sách chọn từ<input type="search" value={query} onChange={(event) => setQuery(event.target.value)} /></label>
          <ul className="workspace-items transfer-preview">{filtered.map(({ id, term, meaningVi }) => (
            <li key={id}><label className="learning-check"><input type="checkbox" checked={selected.includes(id)}
              onChange={(event) => setSelected(event.target.checked ? [...selected, id] : selected.filter((item) => item !== id))} />
              <span><span lang="ja">{term}</span> · {meaningVi}</span></label></li>
          ))}</ul>
          {!filtered.length && <p>Không có từ phù hợp.</p>}
        </>
      )}
      <button type="button" className="secondary-action" disabled={!output.length}
        onClick={() => downloadJson('tu-vung.json', exportVocabulary(output, categories.topics))}>
        Tải JSON · {output.length} từ
      </button>
    </section>
  )
}

function BackupPanel() {
  const { snapshot, update } = useWorkspace()
  const [preview, setPreview] = useState<{ incoming: Workspace; expected: Workspace } | null>(null)
  const [message, setMessage] = useState('')
  const size = Math.ceil(new TextEncoder().encode(JSON.stringify(snapshot.value)).length / 1024)

  async function inspect(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''
    setPreview(null)
    setMessage('')
    if (!file) return
    const expected = snapshot.value
    try { setPreview({ incoming: parseBackup(parseJson(await file.text())), expected }) }
    catch (error) { setMessage(error instanceof Error ? error.message : 'Không đọc được bản sao lưu.') }
  }

  function restore() {
    if (!preview || !window.confirm('Thay thế toàn bộ từ cá nhân, tiến độ và tùy chọn hiện tại bằng bản sao lưu?')) return
    const result = update(() => preview.incoming, preview.expected)
    setMessage(result.ok ? 'Đã khôi phục dữ liệu.' : result.message)
    if (result.ok) setPreview(null)
  }

  return (
    <section className="surface workspace-panel">
      <h2 className="section-title">Sao lưu và khôi phục</h2>
      <button type="button" className="secondary-action" disabled={snapshot.status !== 'ok'}
        onClick={() => downloadJson('shirokuma-sao-luu.json', exportBackup(snapshot.value, new Date()))}>Tải bản sao lưu</button>
      <label>Chọn tệp sao lưu để xem trước<input type="file" accept=".json,application/json" onChange={(event) => void inspect(event)} /></label>
      {preview && (
        <div className="save-notice">
          <p>{preview.incoming.personal.length} từ cá nhân ({preview.incoming.importedIds.length} đã nhập) · {Object.keys(preview.incoming.overrides).length} bản sửa · {preview.incoming.hidden.length} từ ẩn · {preview.incoming.topics.length} chủ đề</p>
          <p>{Object.keys(preview.incoming.progress).length} mục tiến độ · {Object.values(preview.incoming.progress).filter(({ favorite }) => favorite).length} yêu thích · {preview.incoming.history.length} lượt học</p>
          <p>Mục tiêu {preview.incoming.goals.newWords} từ mới và {preview.incoming.goals.reviews} lượt ôn · giao diện {preview.incoming.preferences.theme === 'dark' ? 'tối' : 'sáng'} · furigana {preview.incoming.preferences.showFurigana ? 'bật' : 'tắt'} · phát âm {preview.incoming.preferences.pronunciationSpeed === 'slow' ? 'chậm' : 'thường'}</p>
          {preview.incoming.ai && <p>{preview.incoming.ai.batches.length} lô AI · {preview.incoming.ai.batches
            .flatMap(({ rows }) => rows).filter(({ status }) => status === 'pending').length} đề xuất chờ</p>}
          <button type="button" className="action-link" disabled={snapshot.status !== 'ok'} onClick={restore}>Khôi phục bản sao lưu</button>
        </div>
      )}
      {message && <p className="save-notice transfer-message" role="status">{message}</p>}
      <p className="learning-note">Lưu trữ trên trình duyệt này · định dạng v2 · {snapshot.migrated ? 'đang đọc dữ liệu v1' : 'đọc dữ liệu v2'} · khoảng {size} KiB dữ liệu JSON.</p>
    </section>
  )
}

export function DataTransferPanel() {
  return <><ImportPanel /><ExportPanel /><BackupPanel /></>
}
