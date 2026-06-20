import {
  Bell, Search, Menu, Plus, UserPlus, ClipboardCheck,
  Calendar, Sun, Moon, ChevronDown, LogOut, User, Settings,
  Building2,
} from 'lucide-react'
import { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Avatar } from '@/shared/components/Avatar'
import { formatRelative } from '@/shared/lib/formatters'
import { useAuthStore } from '@/store/auth.store'
import { useUiStore } from '@/store/ui.store'
import { useOrgStore } from '@/store/org.store'
import { useNotificationStore } from '@/store/notification.store'
import { cn } from '@/shared/lib/utils'

function NotificationIcon({ type }: { type: string }) {
  const map: Record<string, string> = {
    leave: 'bg-purple-100 text-purple-600',
    attendance: 'bg-blue-100 text-blue-600',
    payroll: 'bg-green-100 text-green-600',
    system: 'bg-gray-100 text-gray-600',
    alert: 'bg-red-100 text-red-500',
  }
  return (
    <div className={cn('w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 text-xs font-bold', map[type] ?? map.system)}>
      {type[0].toUpperCase()}
    </div>
  )
}

export function Header() {
  const navigate = useNavigate()
  const { user, logout } = useAuthStore()
  const { theme, toggleTheme, toggleMobileSidebar } = useUiStore()
  const { currentOrg, orgs, switchOrg } = useOrgStore()
  const { notifications, unreadCount, markRead, markAllRead } = useNotificationStore()

  const [showNotif, setShowNotif] = useState(false)
  const [showProfile, setShowProfile] = useState(false)
  const [showOrgMenu, setShowOrgMenu] = useState(false)
  const [showQuickAdd, setShowQuickAdd] = useState(false)
  const [search, setSearch] = useState('')

  const notifRef = useRef<HTMLDivElement>(null)
  const profileRef = useRef<HTMLDivElement>(null)
  const orgRef = useRef<HTMLDivElement>(null)
  const qaRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) setShowNotif(false)
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) setShowProfile(false)
      if (orgRef.current && !orgRef.current.contains(e.target as Node)) setShowOrgMenu(false)
      if (qaRef.current && !qaRef.current.contains(e.target as Node)) setShowQuickAdd(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  return (
    <header className="sticky top-0 z-30 bg-white border-b border-gray-100 px-4 lg:px-6 h-16 flex items-center gap-3">
      {/* Mobile menu */}
      <button
        className="lg:hidden p-2 rounded-lg hover:bg-gray-100 text-gray-600"
        onClick={toggleMobileSidebar}
      >
        <Menu size={20} />
      </button>

      {/* Search */}
      <div className="flex-1 max-w-md relative hidden md:block">
        <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search employees, modules..."
          className="w-full pl-9 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
        />
      </div>

      <div className="flex items-center gap-1.5 ml-auto">
        {/* Theme */}
        <button
          onClick={toggleTheme}
          className="p-2 rounded-xl hover:bg-gray-100 text-gray-500 transition-all"
          title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
        >
          {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
        </button>

        {/* Quick Add */}
        <div className="relative" ref={qaRef}>
          <button
            onClick={() => setShowQuickAdd((p) => !p)}
            className="p-2 rounded-xl hover:bg-gray-100 text-gray-500 transition-all"
            title="Quick actions"
          >
            <Plus size={18} />
          </button>
          {showQuickAdd && (
            <div className="absolute right-0 top-full mt-2 bg-white rounded-2xl shadow-dropdown border border-gray-100 p-2 min-w-[180px] animate-fade-in">
              <button onClick={() => { navigate('/employees'); setShowQuickAdd(false) }} className="flex items-center gap-2.5 w-full px-3 py-2.5 rounded-xl hover:bg-gray-50 text-sm text-gray-700 transition-all">
                <UserPlus size={15} className="text-primary" /> Add Employee
              </button>
              <button onClick={() => { navigate('/attendance'); setShowQuickAdd(false) }} className="flex items-center gap-2.5 w-full px-3 py-2.5 rounded-xl hover:bg-gray-50 text-sm text-gray-700 transition-all">
                <ClipboardCheck size={15} className="text-green-600" /> Mark Attendance
              </button>
              <button onClick={() => { navigate('/leave'); setShowQuickAdd(false) }} className="flex items-center gap-2.5 w-full px-3 py-2.5 rounded-xl hover:bg-gray-50 text-sm text-gray-700 transition-all">
                <Calendar size={15} className="text-amber-600" /> Request Leave
              </button>
            </div>
          )}
        </div>

        {/* Notifications */}
        <div className="relative" ref={notifRef}>
          <button
            onClick={() => setShowNotif((p) => !p)}
            className="relative p-2 rounded-xl hover:bg-gray-100 text-gray-500 transition-all"
          >
            <Bell size={18} />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 text-white text-[9px] font-bold rounded-full flex items-center justify-center">
                {unreadCount}
              </span>
            )}
          </button>
          {showNotif && (
            <div className="absolute right-0 top-full mt-2 bg-white rounded-2xl shadow-dropdown border border-gray-100 w-80 animate-fade-in">
              <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
                <p className="font-semibold text-gray-900 text-sm">Notifications</p>
                {unreadCount > 0 && (
                  <button onClick={markAllRead} className="text-xs text-primary hover:underline">
                    Mark all read
                  </button>
                )}
              </div>
              <div className="max-h-72 overflow-y-auto">
                {notifications.slice(0, 8).map((n) => (
                  <button
                    key={n.id}
                    onClick={() => markRead(n.id)}
                    className={cn('w-full flex items-start gap-3 px-4 py-3 hover:bg-gray-50 transition-all text-left', !n.read && 'bg-primary-50/40')}
                  >
                    <NotificationIcon type={n.type} />
                    <div className="flex-1 min-w-0">
                      <p className={cn('text-sm text-gray-800', !n.read && 'font-semibold')}>{n.title}</p>
                      <p className="text-xs text-gray-500 truncate">{n.message}</p>
                      <p className="text-[10px] text-gray-400 mt-0.5">{formatRelative(n.createdAt)}</p>
                    </div>
                    {!n.read && <div className="w-2 h-2 bg-primary rounded-full flex-shrink-0 mt-1.5" />}
                  </button>
                ))}
              </div>
              <div className="p-3 border-t border-gray-100 text-center">
                <button className="text-xs text-primary font-medium hover:underline">View all notifications</button>
              </div>
            </div>
          )}
        </div>

        {/* Org Switcher */}
        <div className="relative hidden md:block" ref={orgRef}>
          <button
            onClick={() => setShowOrgMenu((p) => !p)}
            className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-gray-200 hover:bg-gray-50 transition-all"
          >
            <Building2 size={14} className="text-primary" />
            <span className="text-sm font-medium text-gray-700 max-w-[100px] truncate">{currentOrg.name}</span>
            <ChevronDown size={13} className="text-gray-400" />
          </button>
          {showOrgMenu && (
            <div className="absolute right-0 top-full mt-2 bg-white rounded-2xl shadow-dropdown border border-gray-100 w-52 p-2 animate-fade-in">
              {orgs.map((org) => (
                <button
                  key={org.id}
                  onClick={() => { switchOrg(org.id); setShowOrgMenu(false) }}
                  className={cn('flex items-center gap-2 w-full px-3 py-2.5 rounded-xl text-sm transition-all', org.id === currentOrg.id ? 'bg-primary-50 text-primary font-semibold' : 'text-gray-700 hover:bg-gray-50')}
                >
                  <div className="w-6 h-6 bg-primary/10 rounded-lg flex items-center justify-center flex-shrink-0">
                    <Building2 size={12} className="text-primary" />
                  </div>
                  <span className="truncate">{org.name}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Profile */}
        <div className="relative" ref={profileRef}>
          <button
            onClick={() => setShowProfile((p) => !p)}
            className="flex items-center gap-2 pl-1 pr-2 py-1 rounded-xl hover:bg-gray-50 transition-all"
          >
            <Avatar name={user?.name ?? 'Admin'} size="sm" />
            <div className="hidden md:block text-left">
              <p className="text-xs font-semibold text-gray-800 leading-tight">{user?.name}</p>
              <p className="text-[10px] text-gray-400">{user?.role}</p>
            </div>
            <ChevronDown size={13} className="text-gray-400 hidden md:block" />
          </button>
          {showProfile && (
            <div className="absolute right-0 top-full mt-2 bg-white rounded-2xl shadow-dropdown border border-gray-100 w-52 p-2 animate-fade-in">
              <div className="px-3 py-2.5 border-b border-gray-100 mb-1">
                <p className="text-sm font-semibold text-gray-900">{user?.name}</p>
                <p className="text-xs text-gray-500">{user?.email}</p>
              </div>
              <button className="flex items-center gap-2.5 w-full px-3 py-2.5 rounded-xl hover:bg-gray-50 text-sm text-gray-700 transition-all">
                <User size={15} className="text-gray-500" /> My Profile
              </button>
              <button className="flex items-center gap-2.5 w-full px-3 py-2.5 rounded-xl hover:bg-gray-50 text-sm text-gray-700 transition-all">
                <Settings size={15} className="text-gray-500" /> Settings
              </button>
              <div className="border-t border-gray-100 mt-1 pt-1">
                <button
                  onClick={() => { logout(); navigate('/auth/login') }}
                  className="flex items-center gap-2.5 w-full px-3 py-2.5 rounded-xl hover:bg-red-50 text-sm text-red-500 transition-all"
                >
                  <LogOut size={15} /> Sign Out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
