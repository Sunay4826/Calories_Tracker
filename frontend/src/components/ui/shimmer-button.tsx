import { Loader2 } from 'lucide-react'
import type { ButtonHTMLAttributes } from 'react'
import { cn } from '@/lib/utils'

/** Gradient call-to-action with a moving sheen (shimmer-button pattern from 21st.dev / Magic UI). */
export function ShimmerButton({ className, children, loading, disabled, ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { loading?: boolean }) {
  return (
    <button
      disabled={disabled || loading}
      className={cn(
        'group relative inline-flex h-12 items-center justify-center gap-2 overflow-hidden rounded-xl px-6 font-semibold text-black',
        'bg-[linear-gradient(110deg,#34d399,45%,#a7f3d0,55%,#34d399)] bg-[length:200%_100%] animate-shimmer',
        'shadow-[0_10px_40px_-10px_rgba(52,211,153,.6)] transition-transform active:scale-[.98] disabled:opacity-60 disabled:animate-none',
        className,
      )}
      {...props}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin" />}
      {children}
    </button>
  )
}
