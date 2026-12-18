'use client'

import { Input as BaseInput } from '@base-ui/react/input'
import type { ComponentProps } from 'react'
import { cn } from '@/lib/utils'

export function Input({
  className,
  ...props
}: ComponentProps<typeof BaseInput>): React.JSX.Element {
  return (
    <BaseInput
      className={cn(
        'h-(--control-height,30px) w-full min-w-0 rounded-md border border-input bg-background px-2 text-sm outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50 aria-invalid:border-destructive',
        className
      )}
      {...props}
    />
  )
}
