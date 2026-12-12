import * as React from 'react'
import { Slot } from '@radix-ui/react-slot'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const buttonVariants = cva(
  'tap-target inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-semibold transition-[background-color,border-color,color,transform,box-shadow] duration-200 ease-out-expo hover:-translate-y-px active:translate-y-0 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-45 disabled:hover:translate-y-0 disabled:active:scale-100 motion-reduce:hover:translate-y-0',
  {
    variants: {
      variant: {
        default: 'bg-tawa text-cotton shadow-sm hover:bg-[#2C2620]',
        terracotta: 'bg-terracotta text-cotton shadow-sm hover:bg-terracotta-deep',
        brass: 'bg-brass text-cotton shadow-sm hover:bg-[#1E40AF]',
        secondary: 'bg-secondary text-secondary-foreground border border-border hover:bg-[#E7DEC9]',
        leaf: 'bg-leaf text-cotton shadow-sm hover:bg-[#23482B]',
        outline:
          'border border-input bg-card text-foreground hover:border-tawa hover:bg-secondary/60',
        ghost: 'hover:bg-secondary text-foreground/80 hover:text-foreground',
        destructive: 'bg-red-700 text-cotton hover:bg-red-800',
      },
      size: {
        default: 'h-10 px-4 py-2',
        sm: 'h-9 rounded-md px-3 text-xs',
        lg: 'h-11 rounded-md px-6 text-sm',
        icon: 'size-10',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : 'button'
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    )
  }
)
Button.displayName = 'Button'

export { Button, buttonVariants }
