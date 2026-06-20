import { useState } from 'react'
import { useParams, Link, Navigate } from 'react-router-dom'
import { ArrowLeft, Mail, Phone, MapPin, Calendar, Briefcase, Clock } from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import { format } from 'date-fns'
import { employeeApi } from '@/services/employee-api'
import { attendanceApi } from '@/services/attendance-api'
import { Avatar } from '@/shared/components/Avatar'
import { AttendanceStatusBadge, EmployeeStatusBadge, DeptBadge } from '@/shared/components/Badge'
import { ComingSoon } from '@/shared/components/ComingSoon'
import { cn } from '@/shared/lib/utils'
import { formatCurrencyFull } from '@/shared/lib/formatters'

const TABS = ['Overview', 'Attendance', 'Leave', 'Payroll', 'Documents', 'Timeline'] as const

export function EmployeeProfilePage() {
  const { id } = useParams<{ id: string }>()
  const [tab, setTab] = useState<typeof TABS[number]>('Overview')

  const { data, isLoading } = useQuery({
    queryKey: ['employee', id],
    queryFn: () => employeeApi.getEmployee(id!),
    enabled: !!id,
  })

  const { data: attData } = useQuery({
    queryKey: ['employee-attendance', id],
    queryFn: () => attendanceApi.getDailyAttendance({ search: id }),
    enabled: !!id,
  })

  if (isLoading) {
    return (
      <div className="animate-fade-in">
        <div className="card mb-5 animate-pulse">
          <div className="flex items-start gap-5">
            <div className="w-20 h-20 rounded-2xl bg-gray-200" />
            <div className="flex-1 space-y-3">
              <div className="h-6 bg-gray-200 rounded w-48" />
              <div className="h-4 bg-gray-100 rounded w-32" />
              <div className="h-4 bg-gray-100 rounded w-64" />
            </div>
          </div>
        </div>
      </div>
    )
  }

  const emp = data?.data
  if (!emp) return <Navigate to="/employees" replace />

  const gross = (emp.salary.basic ?? 0) + (emp.salary.hra ?? 0) + (emp.salary.specialAllowance ?? 0) + (emp.salary.conveyance ?? 0) + (emp.salary.medical ?? 0)
  const recentAttendance = attData?.data?.slice(0, 10) ?? []

  return (
    <div className="animate-fade-in">
      {/* Back */}
      <Link to="/employees" className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-primary font-semibold mb-4 transition-colors">
        <ArrowLeft size={16} /> Back to Employees
      </Link>

      {/* Profile Header Card */}
      <div className="card mb-5">
        <div className="flex flex-col sm:flex-row items-start gap-5">
          <Avatar name={emp.fullName} size="xl" />
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">{emp.fullName}</h1>
                <p className="text-gray-500 text-sm mt-0.5">{emp.designation}</p>
                <div className="flex items-center gap-2 mt-2 flex-wrap">
                  <DeptBadge dept={emp.department} />
                  <EmployeeStatusBadge status={emp.status} />
                  <span className="text-xs text-gray-400">{emp.employeeCode}</span>
                </div>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-2 mt-4">
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Mail size={14} className="text-gray-400 flex-shrink-0" />
                <span className="truncate">{emp.email}</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Phone size={14} className="text-gray-400 flex-shrink-0" />
                <span>{emp.phone}</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <MapPin size={14} className="text-gray-400 flex-shrink-0" />
                <span>{emp.workLocation}</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Calendar size={14} className="text-gray-400 flex-shrink-0" />
                <span>Joined {format(new Date(emp.joiningDate), 'MMM d, yyyy')}</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Briefcase size={14} className="text-gray-400 flex-shrink-0" />
                <span>{emp.employeeType.replace('_', ' ')}</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Clock size={14} className="text-gray-400 flex-shrink-0" />
                <span>{emp.shiftName}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1 overflow-x-auto pb-1 mb-5">
        {TABS.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={cn(
              'px-4 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap transition-all',
              tab === t ? 'bg-primary text-white' : 'text-gray-500 hover:text-gray-800 hover:bg-gray-100',
            )}
          >
            {t}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {tab === 'Overview' && (
        <div className="grid lg:grid-cols-2 gap-5 animate-fade-in">
          {/* Personal Info */}
          <div className="card">
            <h3 className="font-bold text-gray-900 mb-4">Employment Details</h3>
            <dl className="space-y-3">
              {[
                { label: 'Employee ID', value: emp.employeeCode },
                { label: 'Department', value: emp.department },
                { label: 'Designation', value: emp.designation },
                { label: 'Employment Type', value: emp.employeeType.replace('_', ' ') },
                { label: 'Work Location', value: emp.workLocation },
                { label: 'Shift', value: emp.shiftName },
                { label: 'Reporting Manager', value: emp.reportingManager ?? '— (No manager)' },
                { label: 'Joining Date', value: format(new Date(emp.joiningDate), 'MMMM d, yyyy') },
              ].map(({ label, value }) => (
                <div key={label} className="flex justify-between items-start gap-4">
                  <dt className="text-sm text-gray-500 flex-shrink-0">{label}</dt>
                  <dd className="text-sm font-semibold text-gray-900 text-right">{value}</dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Salary Breakdown */}
          <div className="card">
            <h3 className="font-bold text-gray-900 mb-4">Salary Breakdown (₹/month)</h3>
            <dl className="space-y-2.5">
              {[
                { label: 'Basic Salary', value: emp.salary.basic },
                { label: 'HRA', value: emp.salary.hra },
                { label: 'Special Allowance', value: emp.salary.specialAllowance },
                { label: 'Conveyance', value: emp.salary.conveyance },
                { label: 'Medical Allowance', value: emp.salary.medical },
              ].map(({ label, value }) => (
                <div key={label} className="flex justify-between items-center">
                  <dt className="text-sm text-gray-500">{label}</dt>
                  <dd className="text-sm font-semibold text-gray-900">₹{value.toLocaleString()}</dd>
                </div>
              ))}
              <div className="border-t border-gray-100 pt-2.5 flex justify-between items-center">
                <dt className="text-sm font-bold text-gray-800">Gross Total</dt>
                <dd className="text-base font-bold text-primary">₹{gross.toLocaleString()}</dd>
              </div>
            </dl>

            <div className="mt-4 pt-4 border-t border-gray-100 space-y-2">
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Deductions Applied</p>
              <div className="flex flex-wrap gap-2">
                {emp.salary.pfApplicable && <span className="text-xs bg-blue-50 text-blue-700 px-2.5 py-1 rounded-full font-medium">PF</span>}
                {emp.salary.esiApplicable && <span className="text-xs bg-green-50 text-green-700 px-2.5 py-1 rounded-full font-medium">ESI</span>}
                {emp.salary.professionalTax && <span className="text-xs bg-purple-50 text-purple-700 px-2.5 py-1 rounded-full font-medium">Prof. Tax</span>}
                {!emp.salary.pfApplicable && !emp.salary.esiApplicable && !emp.salary.professionalTax && (
                  <span className="text-xs text-gray-400">No deductions configured</span>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === 'Attendance' && (
        <div className="animate-fade-in">
          <div className="card overflow-hidden p-0">
            <div className="px-5 py-4 border-b border-gray-100">
              <h3 className="font-bold text-gray-900">Recent Attendance</h3>
              <p className="text-xs text-gray-500 mt-0.5">Today's attendance records for this employee</p>
            </div>
            {recentAttendance.length === 0 ? (
              <div className="p-8 text-center">
                <p className="text-sm text-gray-400">No attendance records found for this employee.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-gray-50/60">
                      {['Date', 'Check In', 'Check Out', 'Hours', 'Status'].map((h) => (
                        <th key={h} className="text-left text-xs font-semibold text-gray-500 uppercase px-5 py-3.5">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {recentAttendance.map((rec) => (
                      <tr key={rec.id} className="border-b border-gray-50 hover:bg-gray-50/50">
                        <td className="px-5 py-3.5 text-sm text-gray-700 font-medium">{format(new Date(rec.date + 'T00:00:00'), 'MMM d, yyyy')}</td>
                        <td className="px-5 py-3.5 text-sm font-mono text-gray-700">{rec.checkIn ?? '—'}</td>
                        <td className="px-5 py-3.5 text-sm font-mono text-gray-700">{rec.checkOut ?? '—'}</td>
                        <td className="px-5 py-3.5 text-sm text-gray-600">{rec.workHours > 0 ? `${rec.workHours.toFixed(1)}h` : '—'}</td>
                        <td className="px-5 py-3.5"><AttendanceStatusBadge status={rec.status} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {(tab === 'Leave' || tab === 'Payroll' || tab === 'Documents' || tab === 'Timeline') && (
        <ComingSoon />
      )}
    </div>
  )
}
