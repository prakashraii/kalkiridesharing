import { useParams } from 'react-router-dom'

const titles: Record<string, string> = {
  payouts: 'Payouts',
  commission: 'Commission',
  benefits: 'Benefits & Insurance',
  subscriptions: 'Subscriptions',
  promotions: 'Promotions',
  support: 'Support & Tickets',
  reports: 'Reports',
  settings: 'Settings',
}

export function ComingSoonPage() {
  const { module } = useParams()
  const name = titles[module ?? ''] ?? 'This module'
  return (
    <div className="flex h-[60vh] flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white text-center">
      <p className="text-lg font-semibold">{name}</p>
      <p className="mt-1 text-sm text-slate-500">Designed in the sidebar, not yet in the Figma screens. Coming soon.</p>
    </div>
  )
}
