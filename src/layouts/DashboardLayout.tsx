import { useEffect, useState } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import {
  Bell,
  Bike,
  ChevronDown,
  Gift,
  LayoutDashboard,
  LifeBuoy,
  LineChart,
  Menu,
  Settings,
  Shield,
  Store,
  Ticket,
  Users,
  UtensilsCrossed,
  Wallet,
  Car,
} from 'lucide-react'
import { api } from '../lib/api'
import { useAuth } from '../store/auth'
import { cn } from '../lib/cn'

const nav = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  {
    label: 'User management',
    icon: Users,
    children: [
      { to: '/users/customers', label: 'Customers' },
      { to: '/users/drivers', label: 'Drivers' },
    ],
  },
  { to: '/rides', label: 'Ride Management', icon: Bike },
  { to: '/rentals', label: 'Rental', icon: Car },
  { to: '/food/orders', label: 'Food orders', icon: UtensilsCrossed },
  { to: '/restaurants', label: 'Restaurants', icon: Store },
  {
    label: 'Wallet & Transactions',
    icon: Wallet,
    children: [
      { to: '/finance/wallet', label: 'Wallet & Transactions' },
      { to: '/coming-soon/payouts', label: 'Payouts' },
      { to: '/coming-soon/commission', label: 'Commission' },
    ],
  },
  { to: '/coming-soon/benefits', label: 'Benefits & Insurance', icon: Shield },
  { to: '/coming-soon/subscriptions', label: 'Subscriptions', icon: Ticket },
  { to: '/coming-soon/promotions', label: 'Promotions', icon: Gift },
  { to: '/coming-soon/support', label: 'Support & Tickets', icon: LifeBuoy },
  { to: '/coming-soon/reports', label: 'Report', icon: LineChart },
  { to: '/coming-soon/settings', label: 'Settings', icon: Settings },
]

const titles: Record<string, string> = {
  '/': 'Dashboard',
  '/users/customers': 'Customers',
  '/users/drivers': 'Drivers',
  '/rides': 'Ride Management',
  '/rentals': 'Rental Management',
  '/food/orders': 'Food Orders',
  '/restaurants': 'Restaurants',
  '/finance/wallet': 'Wallet & Transactions',
}

export function DashboardLayout() {
  const location = useLocation()
  const navigate = useNavigate()
  const { admin, setAdmin } = useAuth()
  const [collapsed, setCollapsed] = useState(false)

  useEffect(() => {
    api
      .get('/auth/me')
      .then((r) => setAdmin(r.data))
      .catch(() => navigate('/login'))
  }, [navigate, setAdmin])

  const title = titles[location.pathname] ?? location.pathname.split('/').filter(Boolean).slice(-1)[0]?.replace(/-/g, ' ') ?? 'Dashboard'

  return (
    <div className="flex min-h-screen bg-page">
      <aside className={cn('flex h-screen flex-col bg-sidebar text-white transition-all', collapsed ? 'w-[72px]' : 'w-[288px]')}>
        <div className="flex h-[120px] items-center justify-center border-b border-white/10 px-4">
          <div className="text-center">
            <div className="mx-auto mb-1 flex size-12 items-center justify-center rounded-full bg-white text-xl font-black text-rose-600">
              K
            </div>
            {!collapsed && <p className="text-sm font-semibold tracking-wide">KALKI SENA</p>}
          </div>
        </div>
        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          {nav.map((item) =>
            item.children ? (
              <NavGroup key={item.label} item={item} collapsed={collapsed} />
            ) : (
              <NavItem key={item.label} item={item} collapsed={collapsed} />
            ),
          )}
        </nav>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-[70px] items-center justify-between border-b border-slate-200 bg-white px-5">
          <div className="flex items-center gap-3">
            <button onClick={() => setCollapsed((v) => !v)} className="rounded p-1 hover:bg-slate-100">
              <Menu className="size-5 text-slate-700" />
            </button>
            <h1 className="text-xl font-semibold">{title}</h1>
          </div>
          <div className="flex items-center gap-4 text-sm text-slate-600">
            <button className="flex items-center gap-1">
              EN <ChevronDown className="size-3" />
            </button>
            <Bell className="size-5" />
            <div className="flex items-center gap-2">
              <Users className="size-5" />
              <span>{admin?.name ?? 'Debit'}</span>
            </div>
            <button
              onClick={async () => {
                await api.post('/auth/logout')
                setAdmin(null)
                navigate('/login')
              }}
            >
              <Settings className="size-5" />
            </button>
          </div>
        </header>
        <main className="flex-1 overflow-auto p-5">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

function NavItem({
  item,
  collapsed,
}: {
  item: { to?: string; label: string; icon: typeof LayoutDashboard; end?: boolean; state?: string }
  collapsed: boolean
}) {
  const Icon = item.icon
  return (
    <NavLink
      to={item.to ?? '/coming-soon'}
      end={item.end}
      state={item.state}
      className={({ isActive }) =>
        cn(
          'flex items-center gap-2.5 rounded-md px-3 py-2 text-sm',
          isActive ? 'bg-white/10 text-white' : 'text-white/80 hover:bg-sidebar-hover',
        )
      }
    >
      <Icon className="size-5 shrink-0" />
      {!collapsed && <span>{item.label}</span>}
    </NavLink>
  )
}

function NavGroup({
  item,
  collapsed,
}: {
  item: {
    label: string
    icon: typeof LayoutDashboard
    children: { to: string; label: string; state?: string }[]
  }
  collapsed: boolean
}) {
  const location = useLocation()
  const openDefault = item.children.some((c) => location.pathname === c.to)
  const [open, setOpen] = useState(openDefault)
  const Icon = item.icon
  return (
    <div>
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-sm text-white/80 hover:bg-sidebar-hover"
      >
        <Icon className="size-5 shrink-0" />
        {!collapsed && (
          <>
            <span className="flex-1 text-left">{item.label}</span>
            <ChevronDown className={cn('size-4 transition', open && 'rotate-180')} />
          </>
        )}
      </button>
      {open && !collapsed && (
        <div className="ml-8 mt-1 space-y-1">
          {item.children.map((child) => (
            <NavLink
              key={child.label}
              to={child.to}
              state={child.state}
              className={({ isActive }) =>
                cn(
                  'block rounded-md px-3 py-1.5 text-sm',
                  isActive ? 'text-white' : 'text-white/70 hover:text-white',
                )
              }
            >
              {child.label}
            </NavLink>
          ))}
        </div>
      )}
    </div>
  )
}
