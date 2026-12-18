import { ListChecks } from 'lucide-react'
import type { FeatureDefinition } from '../types'

export const requestsFeature: FeatureDefinition = {
  id: 'requests',
  title: 'Requests',
  href: '/requests',
  icon: ListChecks,
  permission: 'requests:read'
}
