import { Users } from 'lucide-react'
import type { FeatureDefinition } from '../types'

export const usersFeature: FeatureDefinition = {
  id: 'users',
  title: 'People and roles',
  href: '/admin/users',
  icon: Users,
  permission: 'users:manage'
}
