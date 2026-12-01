import type { LucideIcon } from 'lucide-react'

interface EmptyStateProps {
  icon: LucideIcon
  title: string
  description: string
}

export function EmptyState({ icon: Icon, title, description }: EmptyStateProps) {
  return (
    <section className="surface empty-state">
      <span className="feature-icon"><Icon aria-hidden="true" size={24} /></span>
      <h2>{title}</h2>
      <p>{description}</p>
    </section>
  )
}
