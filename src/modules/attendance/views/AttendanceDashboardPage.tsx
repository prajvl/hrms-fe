import { UserCheck, UserX, CalendarOff, Timer, ClipboardList, Layers, Calendar } from 'lucide-react'
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { StatCard } from '@/shared/components/StatCard'
import { StatCardSkeleton, ChartSkeleton } from '@/shared/components/SkeletonLoader'
import { Avatar } from '@/shared/components/Avatar'
import { RegularizationStatusBadge } from '@/shared/components/Badge'
import { PageHeader } from '@/shared/components/PageHeader'
import { ConfirmDialog } from '@/shared/components/Modal'
import { attendanceApi } from '@/services/attendance-api'
import { useState } from 'react'
import { toast } from 'sonner'
import { format } from 'date-fns'
import type { RegularizationRequest } from '@/types'

const DONUT_COLORS = ['#6C4CF1', '#22C55E', '#F59E0B']

export function AttendanceDashboardPage() {
  const qc = useQueryClient()
  const [rejectId, setRejectId] = useState<string | null>(null)
  const [rejectReason, setRejectReason] = useState('')
  const [confirmApprove, setConfirmApprove] = useState<string | null>(null)

  const { data: statsData, isLoading } = useQuery({ queryKey: ['attendance-stats'], queryFn: () => attendanceApi.getDashboardStats() })
  const { data: regData } = useQuery({ queryKey: ['regularizations', 'PENDING'], queryFn: () => attendanceApi.getRegularizations('PENDING') })

  const approveMut = useMutation({
    mutationFn: (id: string) => attendanceApi.approveRegularization(id),
    onSuccess: () => { toast.success('Regularization approved'); qc.invalidateQueries({ queryKey: ['regularizations'] }) },
    onError: () => toast.error('Failed to approve'),
  })

  const rejectMut = useMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string }) => attendanceApi.rejectRegularization(id, reason),
    onSuccess: () => { toast.success('Regularization rejected'); qc.invalidateQueries({ queryKey: ['regularizations'] }); setRejectId(null); setRejectReason('') },
    onError: () => toast.error('Failed to reject'),
  })

  const stats = statsData?.data
  const pendingRegs = regData?.data?.filter((r) => r.status === 'PENDING') ?? []

  const donutData = stats ? [
    { name: 'On Time', value: stats.todayStatus.onTime },
    { name: 'Remote',  value: stats.todayStatus.remote  },
    { name: 'Field',   value: stats.todayStatus.field   },
  ] : []

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Attendance Overview"
        subtitle={`Hello, Admin — ${format(new Date(), 'EEEE, MMMM d, yyyy')}`}
        breadcrumbs={[{ label: 'Attendance' }]}
        actions={
          <div className="flex gap-2">
            <Link to="/attendance/daily" className="btn-outline flex items-center gap-2 text-sm">
              <ClipboardList size={15} /> Daily Logs
            </Link>
            <Link to="/attendance/shifts" className="btn-outline flex items-center gap-2 text-sm">
              <Layers size={15} /> Shift Rosters
            </Link>
            <Link to="/attendance/policies" className="btn-outline flex items-center gap-2 text-sm">
              <Calendar size={15} /> Policies
            </Link>
          </div>
        }
      />

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {isLoading ? Array.from({ length: 4 }).map((_, i) => <StatCardSkeleton key={i} />) : (
          <>
            <StatCard
              title="Presence Rate"
              value={`${stats?.attendancePercent ?? 0}%`}
              icon={UserCheck}
              trend={2}
              trendLabel=""
              variant="default"
            />
            <StatCard
              title="Total Present"
              value={(stats?.presentToday ?? 0).toLocaleString()}
              icon={UserCheck}
              variant="success"
            />
            <StatCard
              title="On Leave"
              value={stats?.onLeave ?? 0}
              icon={CalendarOff}
              variant="warning"
            />
            <StatCard
              title="Late Comers"
              value={stats?.lateToday ?? 0}
              subtitle="Attention"
              icon={Timer}
              variant="danger"
            />
          </>
        )}
      </div>

      {/* Today's Status + Trend */}
      <div className="grid lg:grid-cols-2 gap-5">
        {/* Today's status donut */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold text-gray-900">Today's Status</h3>
              <p className="text-xs text-gray-500">{format(new Date(), 'MMM d, yyyy')}</p>
            </div>
          </div>
          {isLoading ? <ChartSkeleton height={180} /> : (
            <div className="flex items-center gap-6">
              <div className="relative">
                <PieChart width={160} height={160}>
                  <Pie data={donutData} cx={75} cy={75} innerRadius={50} outerRadius={70} paddingAngle={3} dataKey="value">
                    {donutData.map((_, i) => <Cell key={i} fill={DONUT_COLORS[i]} />)}
                  </Pie>
                </PieChart>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <p className="text-2xl font-bold text-gray-900">{stats?.todayStatus.inOfficePercent ?? 0}%</p>
                  <p className="text-[10px] text-gray-500 font-semibold">IN-OFFICE</p>
                </div>
              </div>
              <div className="space-y-3">
                {[
                  { label: 'On Time', value: stats?.todayStatus.onTime ?? 0, color: 'bg-primary' },
                  { label: 'Remote',  value: stats?.todayStatus.remote ?? 0,  color: 'bg-success' },
                  { label: 'Field',   value: stats?.todayStatus.field ?? 0,   color: 'bg-warning' },
                ].map((item) => (
                  <div key={item.label} className="flex items-center gap-2">
                    <div className={`w-3 h-3 rounded-full ${item.color}`} />
                    <span className="text-sm text-gray-600 w-16">{item.label}</span>
                    <span className="text-sm font-bold text-gray-900">{item.value.toLocaleString()}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* 30-day trend */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-gray-900">Attendance Trend</h3>
            <span className="text-xs font-semibold text-primary bg-primary-50 px-3 py-1 rounded-full">Last 7 Days</span>
          </div>
          {isLoading ? <ChartSkeleton height={160} /> : (
            <ResponsiveContainer width="100%" height={165}>
              <AreaChart data={stats?.weeklyTrend ?? []}>
                <defs>
                  <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6C4CF1" stopOpacity={0.15} />
                    <stop offset="95%" stopColor="#6C4CF1" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" vertical={false} />
                <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#9CA3AF' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#9CA3AF' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #E5E7EB', fontSize: 12 }} />
                <Area type="monotone" dataKey="present" name="Present" stroke="#6C4CF1" fill="url(#areaGrad)" strokeWidth={2.5} dot={{ fill: '#6C4CF1', r: 3 }} />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Department Presence */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold text-gray-900">Department-wise Presence Today</h3>
        </div>
        {isLoading ? <ChartSkeleton height={200} /> : (
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={stats?.departmentWise ?? []} layout="vertical" barSize={18}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" horizontal={false} />
              <XAxis type="number" tick={{ fontSize: 11, fill: '#9CA3AF' }} axisLine={false} tickLine={false} domain={[0, 100]} tickFormatter={(v) => `${v}%`} />
              <YAxis type="category" dataKey="department" tick={{ fontSize: 12, fill: '#374151' }} axisLine={false} tickLine={false} width={90} />
              <Tooltip formatter={(v: number) => [`${v}%`, 'Presence']} contentStyle={{ borderRadius: 12, border: '1px solid #E5E7EB', fontSize: 12 }} />
              <Bar dataKey="percent" name="Presence" fill="#6C4CF1" radius={[0, 6, 6, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* Regularization Requests */}
      <div className="card">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h3 className="font-bold text-gray-900">Regularization Requests</h3>
            {pendingRegs.length > 0 && (
              <p className="text-xs text-amber-600 font-semibold mt-0.5">{pendingRegs.length} pending review</p>
            )}
          </div>
          <Link to="/attendance/regularization" className="text-xs text-primary font-semibold hover:underline">
            View All
          </Link>
        </div>

        {pendingRegs.length === 0 ? (
          <p className="text-sm text-gray-400 text-center py-8">No pending requests</p>
        ) : (
          <div className="space-y-3">
            {pendingRegs.slice(0, 3).map((req) => (
              <RegCard
                key={req.id}
                req={req}
                onApprove={() => setConfirmApprove(req.id)}
                onReject={() => { setRejectId(req.id) }}
                isLoading={approveMut.isPending}
              />
            ))}
          </div>
        )}
      </div>

      {/* Approve confirm */}
      <ConfirmDialog
        open={!!confirmApprove}
        onConfirm={() => { if (confirmApprove) approveMut.mutate(confirmApprove); setConfirmApprove(null) }}
        onCancel={() => setConfirmApprove(null)}
        title="Approve Regularization"
        description="Are you sure you want to approve this attendance regularization request?"
        confirmLabel="Approve"
        variant="primary"
        isLoading={approveMut.isPending}
      />

      {/* Reject modal */}
      {rejectId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setRejectId(null)} />
          <div className="relative bg-white rounded-2xl p-6 w-full max-w-sm animate-fade-in">
            <h3 className="font-bold text-gray-900 mb-2">Reject Regularization</h3>
            <p className="text-sm text-gray-500 mb-4">Please provide a reason for rejection.</p>
            <textarea
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              className="input resize-none mb-4"
              rows={3}
              placeholder="Enter rejection reason..."
            />
            <div className="flex gap-3">
              <button className="btn-outline flex-1" onClick={() => setRejectId(null)}>Cancel</button>
              <button
                className="btn-danger flex-1"
                onClick={() => rejectMut.mutate({ id: rejectId, reason: rejectReason })}
                disabled={!rejectReason.trim() || rejectMut.isPending}
              >
                {rejectMut.isPending ? 'Rejecting...' : 'Reject'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function RegCard({ req, onApprove, onReject, isLoading }: { req: RegularizationRequest; onApprove: () => void; onReject: () => void; isLoading: boolean }) {
  return (
    <div className="bg-gray-50 rounded-2xl p-4 border border-gray-100">
      <div className="flex items-start justify-between gap-3 mb-2">
        <div className="flex items-center gap-3">
          <Avatar name={req.employeeName} size="md" />
          <div>
            <p className="font-semibold text-gray-900 text-sm">{req.employeeName}</p>
            <p className="text-xs text-gray-500">{format(new Date(req.date), 'MMM d')} • {req.requestType}</p>
          </div>
        </div>
        <RegularizationStatusBadge status={req.status} />
      </div>
      {req.reason && <p className="text-sm text-gray-500 italic mb-3 pl-12">"{req.reason}"</p>}
      {req.status === 'PENDING' && (
        <div className="flex gap-2 pl-12">
          <button className="btn-outline text-sm py-1.5 px-4 flex-1" onClick={onReject}>Reject</button>
          <button className="btn-primary text-sm py-1.5 px-4 flex-1" onClick={onApprove} disabled={isLoading}>Approve</button>
        </div>
      )}
    </div>
  )
}
