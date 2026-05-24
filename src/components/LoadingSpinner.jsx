/**
 * Generic loading spinner.
 * @param {{ size?: 'sm'|'md'|'lg', label?: string }} props
 */
export default function LoadingSpinner({ size = 'md', label = 'Loading…' }) {
  const sizeClass = {
    sm: 'h-4 w-4 border-2',
    md: 'h-8 w-8 border-2',
    lg: 'h-12 w-12 border-4',
  }[size]

  return (
    <div className="flex flex-col items-center justify-center gap-2 py-8" role="status" aria-label={label}>
      <span
        className={`${sizeClass} rounded-full border-brand-teal border-t-transparent animate-spin`}
      />
      {label && <span className="text-sm text-slate-500">{label}</span>}
    </div>
  )
}
