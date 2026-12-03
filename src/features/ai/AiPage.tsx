import { Link } from 'react-router'
import { pages } from '../../app/routes'
import { PageHeading } from '../../components/PageHeading'
import { AiInboxPanel } from './AiInboxPanel'
import { AiPromptPanel } from './AiPromptPanel'

export function AiPage() {
  return (
    <>
      <PageHeading title="Tích hợp AI" description="Tạo prompt và duyệt đề xuất từ vựng trên thiết bị." />
      <div className="surface workspace-panel">
        <p><strong>Thủ công.</strong> Sao chép prompt sang ChatGPT, Claude, ChatGPT Dot, Codex hoặc trợ lý tương thích rồi đưa JSON kết quả vào hộp chờ.</p>
        <p className="learning-note">Kết nối và tự động hóa qua nhà cung cấp đang ở phạm vi tương lai.</p>
        <Link className="inline-link" to={pages.settings.path}>Về Cài đặt</Link>
      </div>
      <AiPromptPanel />
      <AiInboxPanel />
    </>
  )
}
