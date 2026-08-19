import type { ReactNode } from 'react'
import { changeLabel, cn, formatNumber } from '../../lib/cn'

export function StatCard({
  title,
  value,
  changePct,
  icon,
  money,
}: {
  title: string
  value: number
  changePct: number
  icon: ReactNode
  money?: boolean
}) {
  const down = changePct < 0
  return (
    <div className="flex min-h-[116px] flex-1 flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between">
        <p className="text-sm text-slate-500">{title}</p>
        <div className="text-slate-400">{icon}</div>
      </div>
      <p className="mt-3 text-2xl font-semibold tracking-tight text-slate-900">
        {money ? `NPR ${formatNumber(Math.round(value / 100))}` : formatNumber(value)}
      </p>
      <p className={cn('mt-1 text-xs', down ? 'text-rose-500' : 'text-emerald-600')}>{changeLabel(changePct)}</p>
    </div>
  )
}
