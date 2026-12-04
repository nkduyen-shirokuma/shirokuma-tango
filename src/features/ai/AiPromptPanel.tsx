import { useRef, useState, type FormEvent } from 'react'
import { useWorkspace } from '../../app/workspaceContext'
import { useCatalog } from '../../app/useCatalog'
import { getAiState } from '../../domain/aiInbox'
import { aiPreferencesSchema, aiProviders, aiTasks } from '../../domain/aiPreferences'
import { aiJsonSchema, generateAiPrompt, makeAiExample } from '../../domain/aiPrompt'
import { promptSourceLimit } from '../../domain/aiPrivacy'
import { downloadJson } from '../../storage/jsonDownload'

export function AiPromptPanel() {
  const { snapshot, update } = useWorkspace()
  const { categories, entries } = useCatalog()
  const preferences = getAiState(snapshot.value).preferences
  const [prompt, setPrompt] = useState('')
  const [notice, setNotice] = useState('')
  const result = useRef<HTMLTextAreaElement>(null)

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const value = (name: string) => String(data.get(name) ?? '')
    const settings = aiPreferencesSchema.safeParse({
      provider: value('provider'), task: value('task'), department: value('department'), topic: value('topic'),
      level: value('level'), difficulty: value('difficulty'), priority: value('priority'), count: Number(value('count')),
    })
    if (!settings.success) { setPrompt(''); setNotice('Kiểm tra cấu hình và số mục từ từ 1 đến 200.'); return }
    try {
      const generated = generateAiPrompt({
        preferences: settings.data, categories, source: value('source'), topicText: value('topicText'),
        target: entries.find(({ id }) => id === value('target')), shareAllowed: data.has('shareAllowed'), now: new Date(),
      })
      const saved = update((workspace) => ({ ...workspace, ai: { ...getAiState(workspace), preferences: settings.data } }))
      setPrompt(generated)
      setNotice(saved.ok ? 'Đã tạo prompt.' : `Đã tạo prompt. ${saved.message}`)
    } catch (error) {
      setPrompt('')
      setNotice(error instanceof Error ? error.message : 'Không tạo được prompt.')
    }
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(prompt)
      setNotice('Đã sao chép prompt.')
    } catch {
      result.current?.focus()
      result.current?.select()
      setNotice('Đã chọn nội dung. Hãy dùng lệnh sao chép của trình duyệt.')
    }
  }

  return (
    <section className="surface workspace-panel">
      <h2 className="section-title">Tạo prompt</h2>
      <form className="ai-form" onSubmit={submit}>
        <div className="workspace-fields">
          <label>Trợ lý AI<select name="provider" defaultValue={preferences.provider}>
            {Object.entries(aiProviders).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
          </select></label>
          <label>Nhiệm vụ<select name="task" defaultValue={preferences.task}>
            {Object.entries(aiTasks).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
          </select></label>
          <label>Phòng ban<select name="department" defaultValue={preferences.department}>
            <option value="">Tùy ngữ cảnh</option>{categories.departments.map(({ id, nameVi }) => <option key={id} value={id}>{nameVi}</option>)}
          </select></label>
          <label>Chủ đề trong ứng dụng<select name="topic" defaultValue={preferences.topic}>
            <option value="">Tùy ngữ cảnh</option>{categories.topics.map(({ id, nameVi }) => <option key={id} value={id}>{nameVi}</option>)}
          </select></label>
          <label>Trình độ tiếng Nhật<select name="level" defaultValue={preferences.level}>
            {aiPreferencesSchema.shape.level.options.map((level) => <option key={level}>{level}</option>)}
          </select></label>
          <label>Độ khó từ vựng<select name="difficulty" defaultValue={preferences.difficulty}>
            <option value="">Tùy ngữ cảnh</option><option value="basic">Cơ bản</option><option value="intermediate">Trung cấp</option><option value="advanced">Nâng cao</option>
          </select></label>
          <label>Mức ưu tiên<select name="priority" defaultValue={preferences.priority}>
            <option value="">Tùy ngữ cảnh</option><option value="low">Thấp</option><option value="normal">Thường</option><option value="high">Cao</option>
          </select></label>
          <label>Số mục tối đa<input type="number" name="count" min={1} max={aiPreferencesSchema.shape.count.maxValue ?? 200} required defaultValue={preferences.count} /></label>
        </div>
        <label>Chủ đề tự nhập<input type="text" name="topicText" maxLength={240} /></label>
        <label>Mục gốc để rà soát<select name="target">
          <option value="">Không chọn mục gốc</option>
          {entries.map(({ id, term, meaningVi }) => <option key={id} lang="ja" value={id}>{term} · {meaningVi}</option>)}
        </select></label>
        <label>Văn bản tham khảo<textarea name="source" rows={4} maxLength={promptSourceLimit}
          placeholder="Dán đoạn tiếng Nhật đã được phép chia sẻ" /></label>
        <label className="learning-check"><input type="checkbox" name="shareAllowed" />
          Nội dung đính kèm được phép chia sẻ và đã bỏ thông tin riêng tư.
        </label>
        <div className="learning-actions">
          <button className="action-link" type="submit">Tạo prompt</button>
          <button className="secondary-action" type="button" onClick={() =>
            downloadJson('shirokuma-ai-example.json', makeAiExample(preferences, new Date()))}>Tải JSON mẫu</button>
          <button className="secondary-action" type="button" onClick={() =>
            downloadJson('shirokuma-ai.schema.json', aiJsonSchema())}>Tải JSON Schema</button>
        </div>
      </form>
      {prompt && <label>Prompt đã tạo<textarea ref={result} readOnly rows={9} value={prompt} /></label>}
      {prompt && <button className="secondary-action" type="button" onClick={() => void copy()}>Sao chép prompt</button>}
      {notice && <p role="status" className="save-notice">{notice}</p>}
    </section>
  )
}
