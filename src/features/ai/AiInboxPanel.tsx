import { useState, type ChangeEvent } from 'react'
import { useWorkspace } from '../../app/workspaceContext'
import { bundledVocabulary } from '../../domain/bundledVocabulary'
import {
  aiRowConflict, approveAiRows, editAiRow, getAiState, rejectAiRows, removableAiEntries,
  rollbackAiBatch, stageAiBatch, storeAiBatch, type InboxCatalog,
} from '../../domain/aiInbox'
import type { AiInboxBatch, AiInboxRow } from '../../domain/aiInboxSchema'
import { aiProviders } from '../../domain/aiPreferences'
import { aiFileByteLimit } from '../../domain/aiPrivacy'
import type { ImportChoice } from '../../domain/vocabularyTransfer'
import { effectiveCategories, newPersonalId, uniqueIdSuffix, type Workspace } from '../../domain/workspace'

function displayDate(date: string) {
  return new Intl.DateTimeFormat('vi-VN', { dateStyle: 'short', timeStyle: 'short' }).format(new Date(date))
}

const sourceLabels = { public: 'Công khai', authorized: 'Được phép', synthetic: 'Tự soạn', topic: 'Chủ đề' }
const changeLabels: Record<string, string> = {
  term: 'Chữ Nhật', reading: 'Hiragana', sinoVietnamese: 'Âm Hán Việt', meaningVi: 'Nghĩa tiếng Việt',
  examples: 'Ví dụ', usageNotes: 'Cách dùng', synonyms: 'Đồng nghĩa', antonyms: 'Trái nghĩa',
  departmentIds: 'Phòng ban', topicIds: 'Chủ đề',
}

function ChangeComparison({ row }: { row: AiInboxRow }) {
  if (!row.correction) return null
  return <div className="ai-comparison">
    <p>Mục gốc <strong>{row.correction.targetId}</strong></p>
    {Object.entries(row.correction.changes).map(([field, value]) => (
      <div key={field}>
        <h4>{changeLabels[field] ?? field}</h4>
        <div className="workspace-columns">
          <div><span className="learning-note">Trước</span><pre>{JSON.stringify(row.before?.[field as keyof typeof row.before] ?? null, null, 2)}</pre></div>
          <div><span className="learning-note">Đề xuất</span><pre>{JSON.stringify(value, null, 2)}</pre></div>
        </div>
      </div>
    ))}
  </div>
}

function ProposedEntry({ row }: { row: AiInboxRow }) {
  const entry = row.entry
  if (!entry) return <ChangeComparison row={row} />
  return (
    <div>
      <dl className="ai-entry">
        <div><dt>Chữ Nhật</dt><dd lang="ja">{entry.term}</dd></div>
        <div><dt>Hiragana</dt><dd lang="ja">{entry.reading ?? '—'}</dd></div>
        <div><dt>Âm Hán Việt</dt><dd>{entry.sinoVietnamese ?? '—'}</dd></div>
        <div><dt>Nghĩa tiếng Việt</dt><dd>{entry.meaningVi}</dd></div>
      </dl>
      <details className="workspace-details"><summary>JSON đề xuất</summary><pre>{JSON.stringify(entry, null, 2)}</pre></details>
    </div>
  )
}

function InboxBatch({ batch, catalog }: { batch: AiInboxBatch; catalog: InboxCatalog }) {
  const { snapshot, update } = useWorkspace()
  const [selected, setSelected] = useState<number[]>([])
  const [choices, setChoices] = useState<Record<number, ImportChoice>>({})
  const [edit, setEdit] = useState<{ row: number; text: string } | null>(null)
  const [notice, setNotice] = useState('')
  const pending = batch.rows.filter(({ status }) => status === 'pending')
  const actionable = selected.filter((number) => pending.some(({ row, issues }) => row === number && !issues.length))
  const approved = batch.rows.filter(({ status }) => status === 'approved').length
  const rejected = batch.rows.filter(({ status }) => status === 'rejected').length
  const duplicates = batch.rows.filter(({ duplicate }) => duplicate).length
  const removable = removableAiEntries(snapshot.value, batch).length

  function perform(transform: (value: Workspace) => Workspace, success: string) {
    const applied = update(transform, snapshot.value)
    setNotice(applied.ok ? success : applied.message)
    return applied.ok
  }

  function approve(rows: number[]) {
    if (!window.confirm(`Duyệt ${rows.length} đề xuất đã chọn vào danh mục cục bộ?`)) return
    if (perform((value) => approveAiRows(value, batch.id, rows, choices, catalog, new Date(), newPersonalId), 'Đã áp dụng các đề xuất đã duyệt.')) {
      setSelected(selected.filter((id) => !rows.includes(id)))
    }
  }

  function openEditor(row: AiInboxRow) {
    setEdit({ row: row.row, text: JSON.stringify(row.entry ?? row.correction ?? (row.kind === 'entry' ? {
      id: 'user-muc-moi', term: '', reading: null, sinoVietnamese: null, meaningVi: '',
    } : { targetId: '', changes: {} }), null, 2) })
  }

  return (
    <details className="surface workspace-panel ai-batch workspace-details" open={pending.length > 0}>
      <summary>{aiProviders[batch.metadata.provider]} · {batch.metadata.id} · {pending.length} chờ duyệt</summary>
      <div className="ai-form">
        <p className="learning-note">Tạo {displayDate(batch.metadata.createdAt)} · Nhận {displayDate(batch.stagedAt)}
          {batch.importedAt ? ` · Duyệt lần đầu ${displayDate(batch.importedAt)}` : ''}</p>
        <p className="learning-note">Nguồn {sourceLabels[batch.metadata.sourceType]}{batch.metadata.sourceDescription ? ` · ${batch.metadata.sourceDescription}` : ''}</p>
        <p>{batch.rows.length} đề xuất · {approved} duyệt · {rejected} từ chối · {duplicates} trùng
          {batch.rolledBack ? ` · ${batch.rolledBack} đã gỡ` : ''}</p>
        <p className="learning-note">Kiểm tra khi nhận · {batch.validation.valid} hợp lệ · {batch.validation.invalid} cần sửa.</p>
        {notice && <p className="save-notice" role="status">{notice}</p>}
        <div className="learning-actions">
          {pending.length > 0 && <>
            <button type="button" className="action-link" disabled={!actionable.length} onClick={() => approve(actionable)}>Duyệt mục đã chọn ({actionable.length})</button>
            <button type="button" className="secondary-action" onClick={() => {
              if (window.confirm('Bỏ các đề xuất còn chờ trong lô này?')) perform(
                (value) => rejectAiRows(value, batch.id, [], new Date()), 'Đã bỏ các mục còn chờ.',
              )
            }}>Bỏ lô đang chờ</button>
          </>}
          {!!removable && <button type="button" className="secondary-action" onClick={() => {
            if (window.confirm(`Gỡ ${removable} từ mới còn nguyên và chưa có tiến độ?`)) {
              perform((value) => rollbackAiBatch(value, batch.id), 'Đã gỡ các từ đủ điều kiện.')
            }
          }}>Gỡ từ mới chưa học ({removable})</button>}
        </div>
        {!pending.length && <p className="learning-note">Lô đã được xử lý. Nhật ký duyệt vẫn được giữ.</p>}
        {pending.map((row) => {
          const conflict = aiRowConflict(row, snapshot.value, batch, catalog)
          const locked = row.issues.length > 0 || (!row.entry && !row.before)
          return <section className="ai-row" key={row.row}>
            <h3>Dòng {row.row + 1} · {row.kind === 'entry' ? 'Đề xuất từ vựng' : 'Bản sửa'}</h3>
            {row.uncertain && <p className="learning-note">Cần kiểm tra lại ngôn ngữ hoặc nội dung trước khi duyệt.</p>}
            {row.issues.length > 0 && <p className="save-notice">{row.issues.join(' · ')}</p>}
            <ProposedEntry row={row} />
            {conflict && <label>Xử lý mục trùng · <span lang="ja">{conflict.term}</span>
              <select value={choices[row.row] ?? ''} onChange={(event) =>
                setChoices({ ...choices, [row.row]: event.target.value as ImportChoice })}>
                <option value="">Chọn cách xử lý</option><option value="skip">Bỏ qua trong lượt này</option>
                <option value="merge">Hợp nhất thông tin</option>
                {conflict.id.startsWith('user-') && <option value="replace">Thay nội dung từ cá nhân</option>}
                <option value="distinct">Giữ như nghĩa riêng</option>
              </select>
            </label>}
            {row.kind === 'correction' && row.duplicate && <p className="learning-note">Có nhiều bản sửa nhắm cùng ID. Duyệt từng bản và đối chiếu lại mục gốc.</p>}
            {row.kind === 'entry' && row.duplicate && !conflict && <label>Xử lý nếu trùng sau khi áp dụng dòng trước
              <select value={choices[row.row] ?? ''} onChange={(event) =>
                setChoices({ ...choices, [row.row]: event.target.value as ImportChoice })}>
                <option value="">Chọn cách xử lý</option><option value="skip">Bỏ qua trong lượt này</option>
                <option value="merge">Hợp nhất thông tin</option><option value="distinct">Giữ như nghĩa riêng</option>
              </select>
            </label>}
            {edit?.row === row.row && <>
              <label>Sửa JSON dòng {row.row + 1}<textarea rows={8} value={edit.text}
                onChange={(event) => setEdit({ ...edit, text: event.target.value })} spellCheck={false} /></label>
              <button type="button" className="secondary-action" onClick={() => {
                if (perform((value) => editAiRow(value, batch.id, row.row, edit.text, catalog), 'Đã lưu bản sửa trong hộp chờ.')) setEdit(null)
              }}>Lưu đề xuất</button>
            </>}
            <div className="learning-actions">
              <label className="learning-check"><input type="checkbox" disabled={locked} checked={selected.includes(row.row)}
                onChange={(event) => setSelected(event.target.checked ? [...selected, row.row] : selected.filter((id) => id !== row.row))} />
                Chọn dòng {row.row + 1}</label>
              <button className="secondary-action" type="button" disabled={locked || Boolean(conflict && !choices[row.row])}
                onClick={() => approve([row.row])}>Duyệt dòng {row.row + 1}</button>
              <button className="secondary-action" type="button" onClick={() => openEditor(row)}>Sửa đề xuất</button>
              <button className="secondary-action" type="button" onClick={() => perform(
                (value) => rejectAiRows(value, batch.id, [row.row]), 'Đã từ chối đề xuất.',
              )}>Từ chối</button>
            </div>
          </section>
        })}
      </div>
    </details>
  )
}

export function AiInboxPanel() {
  const { snapshot, update } = useWorkspace()
  const [text, setText] = useState('')
  const [notice, setNotice] = useState('')
  const ai = getAiState(snapshot.value)
  const catalog = {
    bundled: bundledVocabulary.vocabulary.entries,
    categories: effectiveCategories(bundledVocabulary.categories, snapshot.value),
  }

  async function upload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0]
    event.currentTarget.value = ''
    if (!file) return
    if (file.size > aiFileByteLimit) { setNotice('Tệp vượt quá 1 MiB.'); return }
    try { setText(await file.text()); setNotice(''); }
    catch { setNotice('Không đọc được tệp JSON.') }
  }

  function stage() {
    const state = update((value) => storeAiBatch(value, stageAiBatch(
      text, value, catalog, ai.preferences, `ai-${uniqueIdSuffix()}`, new Date(),
    )), snapshot.value)
    setNotice(state.ok ? 'Đã lưu vào hộp chờ.' : state.message)
    if (state.ok) setText('')
  }

  return (
    <>
      <section className="surface workspace-panel">
        <h2 className="section-title">Hộp chờ AI</h2>
        <label>Tải tệp JSON đề xuất<input type="file" accept=".json,application/json" onChange={(event) => void upload(event)} /></label>
        <label>JSON đề xuất<textarea rows={6} spellCheck={false} value={text} onChange={(event) => setText(event.target.value)} /></label>
        <button className="action-link" type="button" disabled={!text.trim() || snapshot.status !== 'ok'} onClick={stage}>Đưa vào hộp chờ</button>
        <p className="learning-note">Tối đa 1 MiB và 200 đề xuất mỗi lô. Chỉ mục được duyệt mới xuất hiện trong danh mục học.</p>
        {notice && <p className="save-notice" role="status">{notice}</p>}
      </section>
      <section aria-labelledby="ai-batches-title">
        <h2 className="section-title" id="ai-batches-title">Lô đề xuất và lịch sử</h2>
        {ai.batches.length === 0 && <p>Chưa có lô AI.</p>}
        {ai.batches.map((batch) => <InboxBatch key={batch.id} batch={batch} catalog={catalog} />)}
      </section>
    </>
  )
}
