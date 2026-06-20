import type { AttendanceStatus, EmployeeStatus, RegularizationStatus } from '@/types'
import { cn } from '@/shared/lib/utils'

export function AttendanceStatusBadge({ status }: { status: AttendanceStatus }) {
  const map: Record<AttendanceStatus, string> = {
    PRESENT:  'badge badge-success',
    ABSENT:   'badge badge-danger',
    LATE:     'badge badge-warning',
    HALF_DAY: 'badge badge-info',
    ON_LEAVE: 'badge badge-purple',
    WEEK_OFF: 'badge badge-gray',
    HOLIDAY:  'badge badge-gray',
  }
  const label: Record<AttendanceStatus, string> = {
    PRESENT: 'Present', ABSENT: 'Absent', LATE: 'Late',
    HALF_DAY: 'Half Day', ON_LEAVE: 'On Leave', WEEK_OFF: 'Week Off', HOLIDAY: 'Holiday',
  }
  return <span className={map[status]}>{label[status]}</span>
}

export function EmployeeStatusBadge({ status }: { status: EmployeeStatus }) {
  const map: Record<EmployeeStatus, string> = {
    ACTIVE:     'badge badge-success',
    INACTIVE:   'badge badge-gray',
    ON_LEAVE:   'badge badge-orange',
    TERMINATED: 'badge badge-danger',
  }
  const label: Record<EmployeeStatus, string> = {
    ACTIVE: 'Active', INACTIVE: 'Inactive', ON_LEAVE: 'On Leave', TERMINATED: 'Terminated',
  }
  return <span className={map[status]}>{label[status]}</span>
}

export function RegularizationStatusBadge({ status }: { status: RegularizationStatus }) {
  const map: Record<RegularizationStatus, string> = {
    PENDING:  'badge badge-warning',
    APPROVED: 'badge badge-success',
    REJECTED: 'badge badge-danger',
  }
  return <span className={map[status]}>{status}</span>
}

interface DeptBadgeProps { dept: string; className?: string }
const DEPT_COLORS: Record<string, string> = {
  Engineering: 'bg-blue-100 text-blue-700',
  Finance:     'bg-green-100 text-green-700',
  HR:          'bg-pink-100 text-pink-700',
  Operations:  'bg-orange-100 text-orange-700',
  Sales:       'bg-yellow-100 text-yellow-700',
  Marketing:   'bg-purple-100 text-purple-700',
  Product:     'bg-indigo-100 text-indigo-700',
  Design:      'bg-teal-100 text-teal-700',
}

export function DeptBadge({ dept, className }: DeptBadgeProps) {
  const color = DEPT_COLORS[dept] ?? 'bg-gray-100 text-gray-700'
  return <span className={cn('badge', color, className)}>{dept}</span>
}
