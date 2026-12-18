'use client'

import { Button as BaseButton } from '@base-ui/react/button'
import { cva, type VariantProps } from 'class-variance-authority'
import type { ComponentProps } from 'react'
import { cn } from '@/lib/utils'

const buttonVariants = cva(
  'inline-flex h-(--control-height,30px) shrink-0 items-center justify-center gap-1.5 rounded-md px-3 text-sm font-medium whitespace-nowrap transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50',
  {
    variants: {
      variant: {
        default: 'bg-primary text-primary-foreground hover:bg-primary/90',
        outline: 'border border-input bg-background hover:bg-muted',
        ghost: 'hover:bg-muted',
        destructive: 'bg-destructive text-destructive-foreground hover:bg-destructive/90'
      }
    },
    defaultVariants: { variant: 'default' }
  }
)

export function Button({
  className,
  variant,
  ...props
}: ComponentProps<typeof BaseButton> & VariantProps<typeof buttonVariants>): React.JSX.Element {
  return <BaseButton className={cn(buttonVariants({ variant }), className)} {...props} />
}
