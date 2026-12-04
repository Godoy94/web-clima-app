import type { ReactNode } from 'react'

interface Props {
  icon: string
  title: string
  children?: ReactNode
  variant?: 'info' | 'error'
  role?: 'alert'
}

export function StatusMessage({ icon, title, children, variant = 'info', role }: Props) {
  const colors = variant === 'error' ? 'border border-red-200/60 bg-red-500/30' : 'bg-white/10'
  return (
    <div role={role} className={`rounded-2xl p-8 text-center ${colors}`}>
      <p className="text-5xl" aria-hidden="true">
        {icon}
      </p>
      <p className="mt-3 text-lg">{title}</p>
      {children && <p className="text-sky-100">{children}</p>}
    </div>
  )
}

export function Loading() {
  return (
    <div role="status" className="flex items-center justify-center gap-3 rounded-2xl bg-white/10 p-8">
      <span
        aria-hidden="true"
        className="h-6 w-6 animate-spin rounded-full border-4 border-white/40 border-t-white"
      />
      <span>Carregando...</span>
    </div>
  )
}
