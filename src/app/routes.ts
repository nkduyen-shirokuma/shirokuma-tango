import { BookOpen, Building2, ChartNoAxesColumn, History, Layers3, LayoutGrid, Plus, Settings, Sparkles } from 'lucide-react'

export const pages = {
  dashboard: { path: '/', label: 'Tổng quan', icon: LayoutGrid },
  library: { path: '/thu-vien', label: 'Thư viện', icon: BookOpen },
  departments: { path: '/phong-ban', label: 'Phòng ban', icon: Building2 },
  flashcards: { path: '/the-ghi-nho', label: 'Thẻ ghi nhớ', icon: Layers3 },
  review: { path: '/on-tap', label: 'Ôn tập', icon: History },
  add: { path: '/them-tu', label: 'Thêm từ', icon: Plus },
  statistics: { path: '/thong-ke', label: 'Thống kê', icon: ChartNoAxesColumn },
  ai: { path: '/ai', label: 'Tích hợp AI', icon: Sparkles },
  settings: { path: '/cai-dat', label: 'Cài đặt', icon: Settings },
} as const

export const navigation = Object.values(pages).filter((page) => page !== pages.ai)
