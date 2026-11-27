import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const badgeVariants = cva(
  'inline-flex items-center gap-1 rounded-sm border px-2 py-0.5 text-[11px] font-semibold tracking-wide transition-colors',
  {
    variants: {
      variant: {
        default: 'border-border bg-secondary text-secondary-foreground',
        leaf: 'border-leaf/30 bg-leaf-soft text-leaf',
        brass: 'border-brass/40 bg-brass-soft text-tawa',
        terracotta: 'border-terracotta/30 bg-terracotta-soft text-terracotta-deep',
        crispy: 'border-border bg-card text-foreground/85',
        muted: 'border-border bg-muted text-muted-foreground',
        destructive: 'border-terracotta bg-terracotta text-cotton',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
)

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />
}

export { Badge, badgeVariants }
