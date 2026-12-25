import { ReactNode } from 'react'

// A static admin surface - unlike the global .card class (built for
// marketing pages: hover-lift, big padding), this doesn't move on hover and
// uses tighter, table/form-appropriate spacing.
export default function AdminCard({
  children,
  className = '',
  padded = true,
}: {
  children: ReactNode
  className?: string
  padded?: boolean
}) {
  return (
    <div
      className={`bg-white rounded-[14px] border border-zinc-200/80 shadow-soft ${padded ? 'p-5 sm:p-6' : ''} ${className}`}
    >
      {children}
    </div>
  )
}
