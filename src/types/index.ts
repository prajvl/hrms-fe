// ─── Auth ────────────────────────────────────────────────────────────────────
export type UserRole = 'HR_ADMIN' | 'HR_STAFF' | 'MANAGER' | 'EMPLOYEE'

export interface User {
  id: string
  name: string
  email: string
  role: UserRole
  avatar: string | null
  orgId: string
  permissions: string[]
}

// ─── Organization ────────────────────────────────────────────────────────────
export interface Organization {
  id: string
  name: string
  industry: string
  employeeCount: number
  logo: string | null
}

// ─── Employee ────────────────────────────────────────────────────────────────
export type EmployeeStatus = 'ACTIVE' | 'INACTIVE' | 'ON_LEAVE' | 'TERMINATED'
export type EmployeeType = 'FULL_TIME' | 'PART_TIME' | 'CONTRACT' | 'INTERN'

export interface Employee {
  id: string
  employeeCode: string
  firstName: string
  lastName: string
  fullName: string
  email: string
  phone: string
  department: string
  departmentId: string
  designation: string
  designationId: string
  reportingManager: string | null
  reportingManagerId: string | null
  joiningDate: string
  employeeType: EmployeeType
  workLocation: string
  shiftId: string
  shiftName: string
  status: EmployeeStatus
  avatar: string | null
  salary: {
    basic: number
    hra: number
    specialAllowance: number
    conveyance: number
    medical: number
    pfApplicable: boolean
    esiApplicable: boolean
    professionalTax: boolean
  }
}

// ─── Attendance ──────────────────────────────────────────────────────────────
export type AttendanceStatus =
  | 'PRESENT'
  | 'ABSENT'
  | 'LATE'
  | 'HALF_DAY'
  | 'ON_LEAVE'
  | 'WEEK_OFF'
  | 'HOLIDAY'

export type RegularizationStatus = 'PENDING' | 'APPROVED' | 'REJECTED'

export interface AttendanceRecord {
  id: string
  employeeId: string
  employeeName: string
  employeeCode: string
  department: string
  avatar: string | null
  date: string
  checkIn: string | null
  checkOut: string | null
  workHours: number
  lateMinutes: number
  overtimeMinutes: number
  status: AttendanceStatus
  shiftId: string
  regularized: boolean
}

export interface AttendanceStat {
  totalEmployees: number
  presentToday: number
  absentToday: number
  onLeave: number
  lateToday: number
  attendancePercent: number
  weeklyTrend: Array<{ day: string; present: number; absent: number; leave: number; percent: number }>
  departmentWise: Array<{ department: string; present: number; total: number; percent: number }>
  todayStatus: { onTime: number; remote: number; field: number; inOfficePercent: number }
}

export interface Shift {
  id: string
  name: string
  startTime: string
  endTime: string
  graceMinutes: number
  weeklyOff: string[]
  overtimeApplicable: boolean
  maxOvertimeHours: number
  assignedCount: number
}

export interface RegularizationRequest {
  id: string
  employeeId: string
  employeeName: string
  employeeCode: string
  avatar: string | null
  date: string
  requestType: string
  requestedCheckIn: string | null
  requestedCheckOut: string | null
  reason: string
  status: RegularizationStatus
  submittedAt: string
  approvedBy?: string
  rejectionReason?: string
}

export interface AttendancePolicy {
  workWeekDays: string[]
  workingHoursPerDay: number
  fullDayMinHours: number
  halfDayMinHours: number
  graceMinutes: number
  lateMarkEnabled: boolean
  halfDayAfterLateMarks: number
  overtimeEnabled: boolean
  otThresholdMinutes: number
  otRateMultiplier: number
  autoCheckoutEnabled: boolean
  autoCheckoutTime: string
  autoCheckoutNotifyMinutes: number
  biometricSyncEnabled: boolean
  syncIntervalMinutes: number
  webhookUrl: string
  deviceId: string
}

// ─── Payroll ─────────────────────────────────────────────────────────────────
export interface PayrollCycle {
  id: string
  month: number
  year: number
  label: string
  status: 'DRAFT' | 'PROCESSING' | 'APPROVED' | 'DISBURSED'
  currentStep: number
  totalSteps: number
  totalPayout: number
  pendingReimb: number
  taxLiability: number
  headcount: number
}

export interface Payslip {
  id: string
  employeeId: string
  employeeName: string
  designation: string
  department: string
  avatar: string | null
  month: number
  year: number
  monthLabel: string
  netSalary: number
  grossSalary: number
  status: 'GENERATED' | 'PENDING'
}

// ─── Notification ────────────────────────────────────────────────────────────
export interface Notification {
  id: string
  type: 'leave' | 'attendance' | 'payroll' | 'system' | 'alert'
  title: string
  message: string
  read: boolean
  createdAt: string
  actionUrl?: string
}

// ─── API ─────────────────────────────────────────────────────────────────────
export interface ApiResponse<T> {
  success: boolean
  data: T
  message?: string
}

export interface PaginatedResponse<T> {
  success: boolean
  data: T[]
  pagination: {
    page: number
    pageSize: number
    totalRecords: number
    totalPages: number
    hasMore: boolean
  }
  message?: string
}

export class ApiError extends Error {
  constructor(
    message: string,
    public code: string = 'UNKNOWN_ERROR',
    public statusCode: number = 500,
    public details?: unknown,
  ) {
    super(message)
    this.name = 'ApiError'
  }
}
