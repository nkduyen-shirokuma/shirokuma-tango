import { ArrowRight, type LucideIcon } from 'lucide-react'
import { Link } from 'react-router'

interface NavigationCardProps {
  to: string
  icon: LucideIcon
  title: string
  description: string
}

export function NavigationCard({ to, icon: Icon, title, description }: NavigationCardProps) {
  return (
    <Link className="surface navigation-card" to={to}>
      <span className="feature-icon"><Icon aria-hidden="true" size={22} /></span>
      <span className="min-w-0">
        <strong className="block">{title}</strong>
        <span className="navigation-card-description">{description}</span>
      </span>
      <ArrowRight className="navigation-card-arrow" aria-hidden="true" size={18} />
    </Link>
  )
}
