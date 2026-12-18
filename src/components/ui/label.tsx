import type { ComponentProps } from 'react'
import { cn } from '@/lib/utils'

export function Label({
  className,
  htmlFor,
  ...props
}: ComponentProps<'label'> & { htmlFor: string }): React.JSX.Element {
  return <label className={cn('text-sm font-medium', className)} htmlFor={htmlFor} {...props} />
}
