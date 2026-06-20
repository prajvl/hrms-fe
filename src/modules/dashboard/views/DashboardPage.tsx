import {
  Users, UserCheck, UserX, CalendarOff, Clock, Banknote,
  ArrowRight, UserPlus, Play, ClipboardList,
} from 'lucide-react'
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, LineChart, Line, Legend,
} from 'recharts'
import { format } from 'date-fns'
import { useQuery } from '@tanstack/react-query'
import { Link, useNavigate } from 'react-router-dom'
import { StatCard } from '@/shared/components/StatCard'
import { StatCardSkeleton, ChartSkeleton } from '@/shared/components/SkeletonLoader'
import { Avatar } from '@/shared/components/Avatar'
import { formatRelative } from '@/shared/lib/formatters'
import { useAuthStore } from '@/store/auth.store'
import { useOrgStore } from '@/store/org.store'
import { useNotificationStore } from '@/store/notification.store'
import { attendanceApi } from '@/services/attendance-api'

function getGreeting() {
  const h = new Date().getHours()
  if (h < 12) return 'Good morning'
  if (h < 17) return 'Good afternoon'
  return 'Good evening'
}

const EMPLOYEE_GROWTH = [
  { month: 'Jan', count: 1100 }, { month: 'Feb', count: 1120 }, { month: 'Mar', count: 1145 },
  { month: 'Apr', count: 1165 }, { month: 'May', count: 1190 }, { month: 'Jun', count: 1210 },
  { month: 'Jul', count: 1218 }, { month: 'Aug', count: 1225 }, { month: 'Sep', count: 1232 },
  { month: 'Oct', count: 1240 },
]

export function DashboardPage() {
  const { user } = useAuthStore()
  const { currentOrg } = useOrgStore()
  const { notifications } = useNotificationStore()
  const navigate = useNavigate()

  const { data: statsData, isLoading } = useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: () => attendanceApi.getDashboardStats(),
  })

  const stats = statsData?.data

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Greeting */}
      <div>
        <p className="text-sm font-medium text-gray-500 uppercase tracking-wide">
          {format(new Date(), 'EEEE, MMM d')}
        </p>
        <h1 className="text-3xl font-bold text-gray-900 mt-0.5">
          {getGreeting()}, {user?.name?.split(' ')[0]} 👋
        </h1>
        <p className="text-gray-500 text-sm mt-1">{currentOrg.name} • HR Dashboard</p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {isLoading ? (
          Array.from({ length: 6 }).map((_, i) => <StatCardSkeleton key={i} />)
        ) : (
          <>
            <StatCard title="Total Employees" value={currentOrg.employeeCount.toLocaleString()} icon={Users} trend={2.4} trendLabel="vs last month" className="xl:col-span-1" />
            <StatCard title="Present Today" value={`${stats?.presentToday ?? 0}`} subtitle={`${stats?.attendancePercent ?? 0}% on track`} icon={UserCheck} variant="success" />
            <StatCard title="Absent Today" value={stats?.absentToday ?? 0} icon={UserX} variant="danger" />
            <StatCard title="On Leave" value={stats?.onLeave ?? 0} icon={CalendarOff} variant="warning" />
            <StatCard title="Late Arrivals" value={stats?.lateToday ?? 0} icon={Clock} variant="info" />
            <StatCard title="Pending Actions" value="12" subtitle="Requires attention" icon={Banknote} variant="purple" />
          </>
        )}
      </div>

      {/* Payroll Banner */}
      <button
        onClick={() => navigate('/payroll')}
        className="w-full bg-gradient-to-r from-primary to-secondary rounded-2xl p-5 flex items-center justify-between text-white hover:opacity-95 transition-opacity"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
            <Banknote size={20} />
          </div>
          <div className="text-left">
            <p className="text-white/70 text-xs font-semibold uppercase tracking-wide">Payroll Status</p>
            <p className="font-bold text-lg">Processing Cycle Q4-A</p>
          </div>
        </div>
        <ArrowRight size={20} />
      </button>

      {/* Quick Actions */}
      <div>
        <h2 className="text-base font-bold text-gray-900 mb-3">Quick Actions</h2>
        <div className="grid grid-cols-3 gap-3">
          {[
            { label: 'Add Employee',     icon: UserPlus, href: '/employees', color: 'text-primary bg-primary-50' },
            { label: 'Run Payroll',      icon: Play,     href: '/payroll',   color: 'text-green-600 bg-green-50' },
            { label: 'Attendance',       icon: ClipboardList, href: '/attendance', color: 'text-blue-600 bg-blue-50' },
          ].map((a) => (
            <Link key={a.label} to={a.href} className="card flex flex-col items-center gap-3 py-5 hover:shadow-card-hover transition-all group">
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${a.color} group-hover:scale-110 transition-transform`}>
                <a.icon size={22} />
              </div>
              <span className="text-sm font-semibold text-gray-700 text-center leading-tight">{a.label}</span>
            </Link>
          ))}
        </div>
      </div>

      {/* Charts row */}
      <div className="grid lg:grid-cols-2 gap-5">
        {/* Attendance Trend */}
        <div className="card">
          <div className="flex items-center justify-between mb-5">
            <h3 className="font-bold text-gray-900">Attendance Trend</h3>
            <span className="text-xs font-semibold text-primary bg-primary-50 px-3 py-1 rounded-full">Last 7 Days</span>
          </div>
          {isLoading ? <ChartSkeleton height={200} /> : (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={stats?.weeklyTrend ?? []} barSize={24} barCategoryGap="30%">
                <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" vertical={false} />
                <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#9CA3AF' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#9CA3AF' }} axisLine={false} tickLine={false} domain={[0, 20]} />
                <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #E5E7EB', fontSize: 12 }} />
                <Bar dataKey="present" name="Present" fill="#6C4CF1" radius={[6, 6, 0, 0]} />
                <Bar dataKey="absent" name="Absent" fill="#FDE8E8" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
          {stats && (
            <p className="text-center text-primary font-bold text-sm mt-2">
              {stats.attendancePercent}% avg attendance this week
            </p>
          )}
        </div>

        {/* Employee Growth */}
        <div className="card">
          <div className="flex items-center justify-between mb-5">
            <h3 className="font-bold text-gray-900">Employee Growth</h3>
            <span className="text-xs font-semibold text-green-600 bg-green-50 px-3 py-1 rounded-full">YTD 2024</span>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={EMPLOYEE_GROWTH}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" vertical={false} />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#9CA3AF' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#9CA3AF' }} axisLine={false} tickLine={false} domain={[1050, 1300]} />
              <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #E5E7EB', fontSize: 12 }} />
              <Line type="monotone" dataKey="count" name="Employees" stroke="#6C4CF1" strokeWidth={2.5} dot={{ fill: '#6C4CF1', r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Department Distribution + Activity Feed */}
      <div className="grid lg:grid-cols-2 gap-5">
        {/* Department */}
        <div className="card">
          <div className="flex items-center justify-between mb-5">
            <h3 className="font-bold text-gray-900">Dept. Presence Today</h3>
            <Link to="/attendance" className="text-xs text-primary font-semibold hover:underline">View All</Link>
          </div>
          {isLoading ? <ChartSkeleton height={180} /> : (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={stats?.departmentWise ?? []} layout="vertical" barSize={16}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 10, fill: '#9CA3AF' }} axisLine={false} tickLine={false} domain={[0, 100]} tickFormatter={(v) => `${v}%`} />
                <YAxis type="category" dataKey="department" tick={{ fontSize: 11, fill: '#374151' }} axisLine={false} tickLine={false} width={80} />
                <Tooltip formatter={(v: number) => `${v}%`} contentStyle={{ borderRadius: 12, border: '1px solid #E5E7EB', fontSize: 12 }} />
                <Bar dataKey="percent" name="Presence" fill="#6C4CF1" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Activity Feed */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-gray-900">Recent Activity</h3>
            <button className="text-xs text-primary font-semibold hover:underline">See all</button>
          </div>
          <div className="space-y-3">
            {[
              { name: 'John Doe',    action: 'checked in',          detail: 'HQ - Floor 4',              time: '08:45 AM', type: 'checkin' },
              { name: 'System',      action: 'Payroll cycle started',detail: 'Automated system process',  time: '08:00 AM', type: 'system'  },
              { name: 'Sarah Chen',  action: 'leave request',        detail: 'Sick leave • 2 days',       time: 'Yesterday', type: 'leave' },
              { name: 'Rahul Mehta', action: 'joined remotely',      detail: 'Engineering Team',          time: 'Yesterday', type: 'checkin'},
              { name: 'Admin',       action: 'approved 3 requests',  detail: 'Regularization batch',      time: '2d ago',    type: 'system' },
            ].map((a, i) => (
              <div key={i} className="flex items-start gap-3">
                <Avatar name={a.name} size="sm" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-gray-800">
                    <span className="font-semibold">{a.name}</span>{' '}
                    {a.action}
                  </p>
                  <p className="text-xs text-gray-500 truncate">{a.detail}</p>
                </div>
                <p className="text-xs text-gray-400 flex-shrink-0">{a.time}</p>
              </div>
            ))}
            {/* Leave approve action */}
            <div className="flex items-start gap-3">
              <Avatar name="Sarah Chen" size="sm" />
              <div className="flex-1">
                <p className="text-sm text-gray-800"><span className="font-semibold">Sarah Chen</span> leave request</p>
                <p className="text-xs text-gray-500">Annual leave • 5 days</p>
                <div className="flex gap-2 mt-2">
                  <button className="btn-primary text-xs py-1 px-3">Approve</button>
                  <button className="btn-outline text-xs py-1 px-3">Reject</button>
                </div>
              </div>
              <p className="text-xs text-gray-400">Yesterday</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
