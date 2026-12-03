import { useState, type FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router'
import { pages } from '../../app/routes'
import { useCatalog } from '../../app/useCatalog'
import { useWorkspace } from '../../app/workspaceContext'
import { PageHeading } from '../../components/PageHeading'
import { bundledVocabulary } from '../../domain/bundledVocabulary'
import type { VocabularyEntry } from '../../domain/vocabulary'
import {
  effectiveVocabulary, newPersonalId, putEntry, removeCustomTopic, removePersonalEntry, setHidden,
  uniqueIdSuffix, type Workspace,
} from '../../domain/workspace'
import { VocabularyEditor } from './VocabularyEditor'

const standard = bundledVocabulary.vocabulary.entries

export function PersonalVocabularyPage() {
  const [params, setParams] = useSearchParams()
  const [message, setMessage] = useState('')
  const { snapshot, update } = useWorkspace()
  const { categories } = useCatalog()
  const workspace = snapshot.value
  const id = params.get('edit')
  const all = effectiveVocabulary(standard, workspace, true)
  const entry = id ? all.find((item) => item.id === id) : undefined
  const customItems = all.filter((item) => item.id.startsWith('user-') || Object.hasOwn(workspace.overrides, item.id) || workspace.hidden.includes(item.id))

  function change(transform: (current: Workspace) => Workspace, success: string, expected?: Workspace) {
    const result = update(transform, expected)
    setMessage(result.ok ? success : result.message)
    return result.ok
  }

  function save(draft: VocabularyEntry) {
    let savedId = draft.id
    const result = update((current) => {
      savedId = entry ? draft.id : newPersonalId(current)
      return putEntry(current, standard, { ...draft, id: savedId })
    }, workspace)
    if (!result.ok) return result.message
    setParams({ edit: savedId }, { replace: true })
    setMessage('Đã lưu mục từ.')
  }

  function addTopic(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const nameVi = String(new FormData(form).get('name') ?? '').trim()
    if (!nameVi) { setMessage('Nhập tên chủ đề.'); return }
    if (change((current) => ({
      ...current, topics: [...current.topics, { id: `user-topic-${uniqueIdSuffix()}`, nameVi }],
    }), 'Đã thêm chủ đề.')) form.reset()
  }

  function resetOverride(id: string) {
    if (!window.confirm('Bỏ bản sửa cục bộ và dùng lại từ chuẩn?')) return
    change((current) => {
      const overrides = { ...current.overrides }
      delete overrides[id]
      return { ...current, overrides }
    }, 'Đã bỏ bản sửa.', workspace)
  }

  return (
    <>
      <PageHeading title="Thêm từ" description="Quản lý từ cá nhân, chỉnh sửa cục bộ và chủ đề tự tạo." />
      {message && <p role="status" className="save-notice">{message}</p>}
      {snapshot.status !== 'ok' && <p className="save-notice" role="alert">Dữ liệu cục bộ lỗi hoặc không đọc được.</p>}
      {id && !entry && <p className="save-notice">Mục từ không còn trong bộ từ.</p>}
      {entry && <p className="library-toolbar"><span lang="ja">{entry.term}</span><Link className="secondary-action" to={pages.add.path}>Thêm mục mới</Link></p>}
      <VocabularyEditor key={entry ? JSON.stringify(entry) : 'new'} entry={entry} categories={categories} onSave={save} />
      <section className="surface workspace-panel">
        <h2 className="section-title">Từ cá nhân, bản sửa và từ ẩn</h2>
        {!customItems.length && <p>Chưa có mục tùy chỉnh.</p>}
        <ul className="workspace-items">
          {customItems.map(({ id, term, meaningVi }) => {
            const personal = id.startsWith('user-')
            const hidden = workspace.hidden.includes(id)
            return <li key={id}>
              <div><strong lang="ja">{term}</strong> · {meaningVi}{hidden && ' · Đang ẩn'}</div>
              <div className="learning-actions">
                <Link className="secondary-action" to={`?edit=${id}`}>Sửa</Link>
                {personal ? <button className="secondary-action" type="button" onClick={() => {
                  if (!window.confirm('Xóa từ cá nhân và tiến độ hiện tại của từ này?')) return
                  if (change((current) => removePersonalEntry(current, id), 'Đã xóa từ cá nhân.', workspace) && entry?.id === id) setParams({})
                }}>Xóa</button> : <button className="secondary-action" type="button" onClick={() => {
                  if (!hidden && !window.confirm('Ẩn mục này khỏi thư viện và các phiên học?')) return
                  change((current) => setHidden(current, id, !hidden), hidden ? 'Đã hiện lại từ.' : 'Đã ẩn từ.', workspace)
                }}>{hidden ? 'Hiện lại' : 'Ẩn'}</button>}
                {!personal && Object.hasOwn(workspace.overrides, id) && standard.some((item) => item.id === id) &&
                  <button className="secondary-action" type="button" onClick={() => resetOverride(id)}>Bỏ bản sửa</button>}
              </div>
            </li>
          })}
        </ul>
        {entry && !entry.id.startsWith('user-') && !customItems.some((item) => item.id === entry.id) &&
          <button className="secondary-action" type="button" onClick={() => {
            if (window.confirm('Ẩn mục này khỏi thư viện và các phiên học?')) {
              change((current) => setHidden(current, entry.id, true), 'Đã ẩn từ.', workspace)
            }
          }}>Ẩn mục đang sửa</button>}
      </section>
      <section className="surface workspace-panel">
        <h2 className="section-title">Chủ đề tự tạo</h2>
        <form className="workspace-fields" onSubmit={addTopic}>
          <label>Tên chủ đề<input name="name" maxLength={100} required /></label>
          <button className="secondary-action" type="submit">Thêm chủ đề</button>
        </form>
        <ul className="workspace-items">{workspace.topics.map(({ id, nameVi }) => (
          <li key={id}>{nameVi}<button className="secondary-action" type="button" onClick={() => {
            if (window.confirm('Xóa chủ đề và gỡ liên kết khỏi những từ đã gắn?')) {
              change((current) => removeCustomTopic(current, id), 'Đã xóa chủ đề.', workspace)
            }
          }}>Xóa chủ đề</button></li>
        ))}</ul>
      </section>
    </>
  )
}
