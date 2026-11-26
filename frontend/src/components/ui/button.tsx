import { cva, type VariantProps } from 'class-variance-authority'
import { Loader2 } from 'lucide-react'
import type { ButtonHTMLAttributes } from 'react'
import { cn } from '@/lib/utils'

const button = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl font-medium transition-all active:scale-[.97] disabled:pointer-events-none disabled:opacity-50 focus-visible:ring-2 focus-visible:ring-protein/60',
  {
    variants: {
      variant: {
        primary: 'bg-fg text-bg hover:bg-white shadow-[0_0_0_1px_rgba(255,255,255,.1),0_8px_24px_-8px_rgba(255,255,255,.35)]',
        secondary: 'bg-surface-2 text-fg border border-line hover:border-muted/60 hover:bg-[#20202d]',
        ghost: 'text-muted hover:text-fg hover:bg-surface-2',
        danger: 'text-red-300 hover:text-red-200 hover:bg-red-500/10',
      },
      size: { sm: 'h-8 px-3 text-xs', md: 'h-10 px-4 text-sm', lg: 'h-12 px-6 text-base', icon: 'h-10 w-10' },
    },
    defaultVariants: { variant: 'secondary', size: 'md' },
  },
)

type Props = ButtonHTMLAttributes<HTMLButtonElement> & VariantProps<typeof button> & { loading?: boolean }

export function Button({ className, variant, size, loading, children, disabled, ...props }: Props) {
  return (
    <button className={cn(button({ variant, size }), className)} disabled={disabled || loading} {...props}>
      {loading && <Loader2 className="h-4 w-4 animate-spin" />}
      {children}
    </button>
  )
}
