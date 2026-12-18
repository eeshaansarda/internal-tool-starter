import type { LucideIcon } from 'lucide-react'
import type { Permission } from '@/lib/permissions'

export interface FeatureDefinition {
  id: string
  title: string
  href: string
  icon: LucideIcon
  permission: Permission
}
