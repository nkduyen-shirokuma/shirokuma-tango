import { Layers3 } from 'lucide-react'
import { EmptyState } from '../../components/EmptyState'
import { PageHeading } from '../../components/PageHeading'

export function FlashcardsPage() {
  return (
    <>
      <PageHeading title="Thẻ ghi nhớ" description="Ôn lại cách đọc và nghĩa của từ qua flashcard." />
      <EmptyState
        icon={Layers3}
        title="Chưa có bộ thẻ"
        description="Bộ thẻ sẽ dùng từ trong thư viện khi tính năng này được triển khai."
      />
    </>
  )
}
