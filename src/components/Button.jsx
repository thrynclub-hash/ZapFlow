import { forwardRef } from 'react'

const VARIANTS = {
  primary: 'bg-accent hover:bg-accent-dim text-on-accent shadow-xs border border-transparent',
  secondary: 'bg-card hover:bg-surface text-ink border border-border shadow-xs',
  ghost: 'bg-transparent hover:bg-surface/80 text-muted hover:text-ink border border-transparent',
  danger: 'bg-red-600 hover:bg-red-700 text-on-accent shadow-xs border border-transparent',
}

const SIZES = {
  sm: 'px-3 py-1.5 text-xs rounded-lg gap-1.5',
  md: 'px-4 py-2 text-sm rounded-xl gap-2',
  lg: 'px-5 py-2.5 text-sm rounded-xl gap-2',
}

const Button = forwardRef(function Button(
  {
    variant = 'primary',
    size = 'md',
    loading = false,
    disabled = false,
    className = '',
    children,
    ...props
  },
  ref
) {
  return (
    <button
      ref={ref}
      disabled={disabled || loading}
      className={`btn-press inline-flex items-center justify-center font-display font-semibold disabled:opacity-50 disabled:cursor-not-allowed ${
        VARIANTS[variant] || VARIANTS.primary
      } ${SIZES[size] || SIZES.md} ${className}`}
      {...props}
    >
      {loading && (
        <span className="w-3.5 h-3.5 border-2 border-current border-t-transparent rounded-full animate-spin shrink-0" />
      )}
      {children}
    </button>
  )
})

export default Button
