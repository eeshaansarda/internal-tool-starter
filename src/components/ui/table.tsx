import type { ComponentProps } from 'react'
import { cn } from '@/lib/utils'

export function Table({ className, ...props }: ComponentProps<'table'>): React.JSX.Element {
  return (
    <div className="w-full overflow-x-auto">
      <table className={cn('w-full border-collapse text-sm', className)} {...props} />
    </div>
  )
}

export function TableHead({ className, ...props }: ComponentProps<'thead'>): React.JSX.Element {
  return <thead className={cn('border-b border-border text-left', className)} {...props} />
}

export function TableBody({ className, ...props }: ComponentProps<'tbody'>): React.JSX.Element {
  return <tbody className={cn('divide-y divide-border', className)} {...props} />
}

export function TableRow({ className, ...props }: ComponentProps<'tr'>): React.JSX.Element {
  return <tr className={cn('h-(--row-height,32px) hover:bg-muted/60', className)} {...props} />
}

export function TableHeaderCell({ className, ...props }: ComponentProps<'th'>): React.JSX.Element {
  return (
    <th
      className={cn('px-3 py-1.5 text-xs font-semibold text-muted-foreground', className)}
      {...props}
    />
  )
}

export function TableCell({ className, ...props }: ComponentProps<'td'>): React.JSX.Element {
  return <td className={cn('px-3 py-1', className)} {...props} />
}
