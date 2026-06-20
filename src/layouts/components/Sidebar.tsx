import {
  LayoutDashboard, Users, Clock, CalendarOff, Banknote,
  Briefcase, TrendingUp, FolderOpen, BarChart2, Megaphone,
  Settings, ChevronDown, ChevronRight, PanelLeftClose, PanelLeftOpen,
  ClipboardList, Calendar, ShieldCheck, RotateCcw,
} from 'lucide-react'
import { NavLink, useLocation } from 'react-router-dom'
import { useState } from 'react'
import { cn } from '@/shared/lib/utils'
import { useUiStore } from '@/store/ui.store'

interface NavItem {
  label: string
  href?: string
  icon: React.ElementType
  children?: NavItem[]
  badge?: number
  comingSoon?: boolean
}

const NAV: NavItem[] = [
  { label: 'Dashboard',    href: '/dashboard',   icon: LayoutDashboard },
  { label: 'Employees',    href: '/employees',   icon: Users },
  {
    label: 'Attendance', icon: Clock,
    children: [
      { label: 'Overview',          href: '/attendance',               icon: LayoutDashboard },
      { label: 'Daily Logs',        href: '/attendance/daily',         icon: ClipboardList   },
      { label: 'Regularization',    href: '/attendance/regularization',icon: RotateCcw, badge: 3 },
      { label: 'Shifts',            href: '/attendance/shifts',        icon: Calendar        },
      { label: 'Policies',          href: '/attendance/policies',      icon: ShieldCheck     },
    ],
  },
  { label: 'Leaves',       href: '/leave',        icon: CalendarOff,  comingSoon: true },
  { label: 'Payroll',      href: '/payroll',      icon: Banknote },
  { label: 'Recruitment',  href: '/recruitment',  icon: Briefcase,    comingSoon: true },
  { label: 'Performance',  href: '/performance',  icon: TrendingUp,   comingSoon: true },
  { label: 'Documents',    href: '/documents',    icon: FolderOpen,   comingSoon: true },
  { label: 'Reports',      href: '/reports',      icon: BarChart2,    comingSoon: true },
  { label: 'Announcements',href: '/announcements',icon: Megaphone,    comingSoon: true },
  { label: 'Settings',     href: '/settings',     icon: Settings,     comingSoon: true },
]

const SECTION_LABELS: Record<number, string> = { 0: 'MAIN', 4: 'HR TOOLS', 7: 'MANAGEMENT' }

function NavItemComp({ item, collapsed }: { item: NavItem; collapsed: boolean }) {
  const location = useLocation()
  const isParentActive = item.children?.some((c) => c.href && location.pathname.startsWith(c.href))
  const [open, setOpen] = useState(isParentActive ?? false)

  if (item.children) {
    return (
      <div>
        <button
          onClick={() => setOpen((p) => !p)}
          className={cn(
            'w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all',
            isParentActive ? 'bg-primary-50 text-primary' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900',
            collapsed && 'justify-center',
          )}
          title={collapsed ? item.label : undefined}
        >
          <item.icon size={18} className="flex-shrink-0" />
          {!collapsed && (
            <>
              <span className="flex-1 text-left">{item.label}</span>
              {open ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
            </>
          )}
        </button>

        {open && !collapsed && (
          <div className="ml-4 mt-1 space-y-0.5 border-l-2 border-gray-100 pl-3">
            {item.children.map((child) => (
              <NavLink
                key={child.href}
                to={child.href!}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-2 px-3 py-2 rounded-xl text-sm transition-all',
                    isActive ? 'bg-primary text-white font-semibold' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900',
                  )
                }
              >
                <child.icon size={15} className="flex-shrink-0" />
                <span>{child.label}</span>
                {child.badge && (
                  <span className="ml-auto bg-primary-100 text-primary text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                    {child.badge}
                  </span>
                )}
              </NavLink>
            ))}
          </div>
        )}
      </div>
    )
  }

  return (
    <NavLink
      to={item.href!}
      title={collapsed ? item.label : undefined}
      className={({ isActive }) =>
        cn(
          'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all',
          isActive ? 'bg-primary text-white' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900',
          collapsed && 'justify-center',
        )
      }
    >
      <item.icon size={18} className="flex-shrink-0" />
      {!collapsed && (
        <>
          <span className="flex-1">{item.label}</span>
          {item.comingSoon && (
            <span className="text-[9px] font-bold text-gray-400 bg-gray-100 px-1.5 py-0.5 rounded-full uppercase tracking-wide">
              Soon
            </span>
          )}
        </>
      )}
    </NavLink>
  )
}

export function Sidebar() {
  const { sidebarCollapsed, toggleSidebar, sidebarMobileOpen, setMobileSidebarOpen } = useUiStore()

  return (
    <>
      {/* Mobile overlay */}
      {sidebarMobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={() => setMobileSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          'fixed top-0 left-0 z-50 h-full bg-white border-r border-gray-100 flex flex-col transition-all duration-300',
          'lg:static lg:z-auto',
          sidebarCollapsed ? 'w-[72px]' : 'w-[260px]',
          sidebarMobileOpen ? 'translate-x-0 w-[260px]' : '-translate-x-full lg:translate-x-0',
        )}
      >
        {/* Logo */}
        <div className={cn('flex items-center gap-3 px-4 py-5 border-b border-gray-100', sidebarCollapsed && 'justify-center px-3')}>
          <div className="w-9 h-9 bg-primary rounded-xl flex items-center justify-center flex-shrink-0">
            <span className="text-white font-bold text-sm">HR</span>
          </div>
          {!sidebarCollapsed && (
            <div>
              <p className="font-bold text-gray-900 text-sm leading-tight">HRMS Portal</p>
              <p className="text-[10px] text-gray-400">Enterprise Platform</p>
            </div>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto p-3 space-y-0.5">
          {NAV.map((item, i) => (
            <div key={item.label}>
              {SECTION_LABELS[i] && !sidebarCollapsed && (
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest px-3 pt-4 pb-1.5">
                  {SECTION_LABELS[i]}
                </p>
              )}
              <NavItemComp item={item} collapsed={sidebarCollapsed} />
            </div>
          ))}
        </nav>

        {/* Collapse toggle */}
        <div className="p-3 border-t border-gray-100">
          <button
            onClick={toggleSidebar}
            className="hidden lg:flex w-full items-center justify-center gap-2 px-3 py-2 rounded-xl text-gray-500 hover:bg-gray-50 hover:text-gray-700 transition-all text-sm"
            title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {sidebarCollapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
            {!sidebarCollapsed && <span className="text-xs">Collapse</span>}
          </button>
        </div>
      </aside>
    </>
  )
}
