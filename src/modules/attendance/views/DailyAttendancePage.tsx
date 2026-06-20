import { useState } from 'react'
import { Search, Filter, Download, ChevronDown } from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import { format } from 'date-fns'
import { PageHeader } from '@/shared/components/PageHeader'
import { Avatar } from '@/shared/components/Avatar'
import { AttendanceStatusBadge } from '@/shared/components/Badge'
import { TableSkeleton } from '@/shared/components/SkeletonLoader'
import { EmptyState } from '@/shared/components/EmptyState'
import { attendanceApi } from '@/services/attendance-api'
import { useDebounce } from '@/hooks/useDebounce'
import { cn } from '@/shared/lib/utils'
import { formatWorkHours } from '@/shared/lib/formatters'
import { ClipboardList } from 'lucide-react'

const DEPTS = ['all', 'Engineering', 'Finance', 'HR', 'Operations', 'Sales', 'Marketing', 'Product', 'Design']
const STATUSES = ['all', 'PRESENT', 'ABSENT', 'LATE', 'HALF_DAY', 'ON_LEAVE', 'WEEK_OFF', 'HOLIDAY']

export function DailyAttendancePage() {
  const [date, setDate] = useState(format(new Date(), 'yyyy-MM-dd'))
  const [search, setSearch] = useState('')
  const [department, setDepartment] = useState('all')
  const [status, setStatus] = useState('all')
  const [page, setPage] = useState(1)
  const [showFilters, setShowFilters] = useState(false)

  const debouncedSearch = useDebounce(search, 300)

  const { data, isLoading } = useQuery({
    queryKey: ['daily-attendance', date, debouncedSearch, department, status, page],
    queryFn: () => attendanceApi.getDailyAttendance({ date, search: debouncedSearch || undefined, department, status, page, limit: 10 }),
  })

  return (
    <div className="animate-fade-in">
      <PageHeader
        title="Daily Attendance"
        subtitle="View and manage employee attendance records"
        breadcrumbs={[{ label: 'Attendance', href: '/attendance' }, { label: 'Daily Logs' }]}
        actions={
          <button className="btn-outline flex items-center gap-2 text-sm">
            <Download size={15} /> Export CSV
          </button>
        }
      />

      {/* Date + Filter bar */}
      <div className="card mb-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="date"
            value={date}
            onChange={(e) => { setDate(e.target.value); setPage(1) }}
            className="input sm:w-48"
          />
          <div className="relative flex-1">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1) }}
              placeholder="Search employee name or ID..."
              className="input pl-9"
            />
          </div>
          <button
            onClick={() => setShowFilters((p) => !p)}
            className={cn('btn-outline flex items-center gap-2', showFilters && 'bg-primary-50 border-primary text-primary')}
          >
            <Filter size={15} /> Filters <ChevronDown size={13} className={cn('transition-transform', showFilters && 'rotate-180')} />
          </button>
        </div>

        {/* Status quick filter chips */}
        <div className="flex items-center gap-2 mt-3 overflow-x-auto pb-1">
          {STATUSES.map((s) => (
            <button
              key={s}
              onClick={() => { setStatus(s); setPage(1) }}
              className={cn(
                'px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all capitalize',
                status === s ? 'bg-primary text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200',
              )}
            >
              {s === 'all' ? `All Employees (${data?.pagination.totalRecords ?? 0})` : s.replace('_', ' ')}
            </button>
          ))}
        </div>

        {showFilters && (
          <div className="mt-4 pt-4 border-t border-gray-100 animate-slide-in">
            <div>
              <label className="label">Department</label>
              <select value={department} onChange={(e) => { setDepartment(e.target.value); setPage(1) }} className="input sm:w-64">
                {DEPTS.map((d) => <option key={d} value={d}>{d === 'all' ? 'All Departments' : d}</option>)}
              </select>
            </div>
          </div>
        )}
      </div>

      {/* Summary chips */}
      {data && (
        <div className="flex items-center gap-3 mb-4 overflow-x-auto pb-1">
          {[
            { label: 'Total', value: data.pagination.totalRecords, color: 'bg-gray-100 text-gray-700' },
          ].map((s) => (
            <div key={s.label} className={`px-4 py-2 rounded-xl text-sm font-semibold ${s.color}`}>
              {s.label}: {s.value}
            </div>
          ))}
          <p className="text-xs text-gray-400 ml-auto">{format(new Date(date + 'T00:00:00'), 'EEEE, MMMM d, yyyy')}</p>
        </div>
      )}

      {/* Table */}
      <div className="card overflow-hidden p-0">
        {isLoading ? (
          <div className="p-6"><TableSkeleton rows={10} cols={7} /></div>
        ) : !data?.data.length ? (
          <EmptyState icon={ClipboardList} title="No records found" description="No attendance records match your filters." />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-100 bg-gray-50/60">
                    {['Employee', 'Department', 'Check In', 'Check Out', 'Hours', 'Late', 'Status'].map((h) => (
                      <th key={h} className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wide px-5 py-3.5">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {data.data.map((rec) => (
                    <tr key={rec.id} className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <Avatar name={rec.employeeName} size="sm" />
                          <div>
                            <p className="text-sm font-semibold text-gray-900">{rec.employeeName}</p>
                            <p className="text-xs text-gray-400">{rec.employeeCode}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4 text-sm text-gray-600">{rec.department}</td>
                      <td className="px-5 py-4 text-sm font-mono text-gray-700">{rec.checkIn ?? '—'}</td>
                      <td className="px-5 py-4 text-sm font-mono text-gray-700">{rec.checkOut ?? '—'}</td>
                      <td className="px-5 py-4 text-sm text-gray-600">{rec.workHours > 0 ? formatWorkHours(rec.workHours) : '—'}</td>
                      <td className="px-5 py-4">
                        {rec.lateMinutes > 0 ? (
                          <span className="text-xs font-semibold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full">+{rec.lateMinutes}m</span>
                        ) : <span className="text-gray-400 text-sm">—</span>}
                      </td>
                      <td className="px-5 py-4">
                        <AttendanceStatusBadge status={rec.status} />
                        {rec.regularized && <span className="ml-1 text-[10px] text-primary font-semibold">(R)</span>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {data.pagination.totalPages > 1 && (
              <div className="flex items-center justify-between px-5 py-4 border-t border-gray-100">
                <p className="text-xs text-gray-500">
                  Showing {(page - 1) * 10 + 1}–{Math.min(page * 10, data.pagination.totalRecords)} of {data.pagination.totalRecords}
                </p>
                <div className="flex items-center gap-1">
                  <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1} className="btn-ghost py-1.5 px-3 text-xs disabled:opacity-40">Previous</button>
                  {Array.from({ length: Math.min(5, data.pagination.totalPages) }, (_, i) => i + 1).map((p) => (
                    <button key={p} onClick={() => setPage(p)} className={cn('w-8 h-8 rounded-lg text-xs font-semibold', page === p ? 'bg-primary text-white' : 'text-gray-600 hover:bg-gray-100')}>
                      {p}
                    </button>
                  ))}
                  <button onClick={() => setPage((p) => Math.min(data.pagination.totalPages, p + 1))} disabled={!data.pagination.hasMore} className="btn-ghost py-1.5 px-3 text-xs disabled:opacity-40">Next</button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
