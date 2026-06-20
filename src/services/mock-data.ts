import type { Employee, AttendanceRecord, AttendanceStat, Shift, RegularizationRequest, Payslip, PayrollCycle } from '@/types'
import { format, subDays } from 'date-fns'

// ─── Avatars (initials fallback) ─────────────────────────────────────────────
export const AVATAR_COLORS = [
  '#6C4CF1', '#8B5CF6', '#EC4899', '#F59E0B', '#10B981',
  '#3B82F6', '#EF4444', '#14B8A6', '#F97316', '#6366F1',
]

// ─── Departments & Designations ──────────────────────────────────────────────
export const DEPARTMENTS = ['Engineering', 'Finance', 'HR', 'Operations', 'Sales', 'Marketing', 'Product', 'Design']

export const DESIGNATIONS: Record<string, string[]> = {
  Engineering: ['Senior Engineer', 'Backend Engineer', 'Frontend Engineer', 'DevOps Engineer', 'Tech Lead'],
  Finance: ['Finance Manager', 'Accountant', 'Senior Accountant', 'CFO'],
  HR: ['HR Manager', 'HR Executive', 'Recruiter', 'HR Director'],
  Operations: ['Operations Manager', 'Operations Executive', 'Team Lead'],
  Sales: ['Sales Manager', 'Business Development', 'Account Executive', 'Sales Lead'],
  Marketing: ['Marketing Manager', 'Content Strategist', 'SEO Specialist', 'Marketing Lead'],
  Product: ['Product Manager', 'Product Owner', 'Business Analyst'],
  Design: ['UI/UX Designer', 'Senior Designer', 'Graphic Designer', 'Principal Designer'],
}

// ─── Employees ────────────────────────────────────────────────────────────────
export const MOCK_EMPLOYEES: Employee[] = [
  { id: 'e1',  employeeCode: 'EMP8842', firstName: 'Elena',   lastName: 'Rodriguez', fullName: 'Elena Rodriguez', email: 'elena@nirantix.com',   phone: '+91 98765 43210', department: 'Engineering', departmentId: 'd1', designation: 'Senior Frontend Engineer', designationId: 'dsg1', reportingManager: 'Liam Peterson', reportingManagerId: 'e4', joiningDate: '2022-03-15', employeeType: 'FULL_TIME', workLocation: 'HQ - Floor 3', shiftId: 's1', shiftName: 'General Shift', status: 'ACTIVE',   avatar: null, salary: { basic: 80000, hra: 32000, specialAllowance: 15000, conveyance: 3200, medical: 1250, pfApplicable: true,  esiApplicable: false, professionalTax: true } },
  { id: 'e2',  employeeCode: 'EMP9012', firstName: 'Marcus',  lastName: 'Thorne',    fullName: 'Marcus Thorne',   email: 'marcus@nirantix.com',   phone: '+91 98765 43211', department: 'Product',      departmentId: 'd7', designation: 'Principal Product Designer', designationId: 'dsg2', reportingManager: null, reportingManagerId: null, joiningDate: '2021-07-22', employeeType: 'FULL_TIME', workLocation: 'HQ - Floor 4', shiftId: 's1', shiftName: 'General Shift', status: 'ON_LEAVE', avatar: null, salary: { basic: 90000, hra: 36000, specialAllowance: 18000, conveyance: 3600, medical: 1250, pfApplicable: true,  esiApplicable: false, professionalTax: true } },
  { id: 'e3',  employeeCode: 'EMP8755', firstName: 'Sarah',   lastName: 'Jenkins',   fullName: 'Sarah Jenkins',   email: 'sarah@nirantix.com',    phone: '+91 98765 43212', department: 'HR',           departmentId: 'd3', designation: 'HR Director',               designationId: 'dsg3', reportingManager: null, reportingManagerId: null, joiningDate: '2020-01-10', employeeType: 'FULL_TIME', workLocation: 'HQ - Floor 2', shiftId: 's1', shiftName: 'General Shift', status: 'ACTIVE',   avatar: null, salary: { basic: 95000, hra: 38000, specialAllowance: 20000, conveyance: 3800, medical: 1250, pfApplicable: true,  esiApplicable: false, professionalTax: true } },
  { id: 'e4',  employeeCode: 'EMP9231', firstName: 'Liam',    lastName: 'Peterson',  fullName: 'Liam Peterson',   email: 'liam@nirantix.com',     phone: '+91 98765 43213', department: 'Engineering', departmentId: 'd1', designation: 'Backend Systems Lead',      designationId: 'dsg4', reportingManager: null, reportingManagerId: null, joiningDate: '2019-11-05', employeeType: 'FULL_TIME', workLocation: 'HQ - Floor 3', shiftId: 's1', shiftName: 'General Shift', status: 'ACTIVE',   avatar: null, salary: { basic: 100000, hra: 40000, specialAllowance: 22000, conveyance: 4000, medical: 1250, pfApplicable: true, esiApplicable: false, professionalTax: true } },
  { id: 'e5',  employeeCode: 'EMP7834', firstName: 'Priya',   lastName: 'Sharma',    fullName: 'Priya Sharma',    email: 'priya@nirantix.com',    phone: '+91 98765 43214', department: 'Finance',      departmentId: 'd2', designation: 'Finance Manager',           designationId: 'dsg5', reportingManager: null, reportingManagerId: null, joiningDate: '2021-04-18', employeeType: 'FULL_TIME', workLocation: 'HQ - Floor 2', shiftId: 's1', shiftName: 'General Shift', status: 'ACTIVE',   avatar: null, salary: { basic: 75000, hra: 30000, specialAllowance: 14000, conveyance: 3000, medical: 1250, pfApplicable: true,  esiApplicable: true,  professionalTax: true } },
  { id: 'e6',  employeeCode: 'EMP6521', firstName: 'Rahul',   lastName: 'Mehta',     fullName: 'Rahul Mehta',     email: 'rahul@nirantix.com',    phone: '+91 98765 43215', department: 'Engineering', departmentId: 'd1', designation: 'DevOps Engineer',           designationId: 'dsg6', reportingManager: 'Liam Peterson', reportingManagerId: 'e4', joiningDate: '2023-01-09', employeeType: 'FULL_TIME', workLocation: 'Remote',       shiftId: 's1', shiftName: 'General Shift', status: 'ACTIVE',   avatar: null, salary: { basic: 65000, hra: 26000, specialAllowance: 12000, conveyance: 2600, medical: 1250, pfApplicable: true,  esiApplicable: false, professionalTax: true } },
  { id: 'e7',  employeeCode: 'EMP7102', firstName: 'Ananya',  lastName: 'Singh',     fullName: 'Ananya Singh',    email: 'ananya@nirantix.com',   phone: '+91 98765 43216', department: 'Marketing',    departmentId: 'd6', designation: 'Marketing Manager',         designationId: 'dsg7', reportingManager: null, reportingManagerId: null, joiningDate: '2022-08-14', employeeType: 'FULL_TIME', workLocation: 'HQ - Floor 1', shiftId: 's1', shiftName: 'General Shift', status: 'ACTIVE',   avatar: null, salary: { basic: 70000, hra: 28000, specialAllowance: 13000, conveyance: 2800, medical: 1250, pfApplicable: true,  esiApplicable: false, professionalTax: true } },
  { id: 'e8',  employeeCode: 'EMP8390', firstName: 'James',   lastName: 'Wilson',    fullName: 'James Wilson',    email: 'james@nirantix.com',    phone: '+91 98765 43217', department: 'Sales',        departmentId: 'd5', designation: 'Sales Manager',             designationId: 'dsg8', reportingManager: null, reportingManagerId: null, joiningDate: '2020-06-22', employeeType: 'FULL_TIME', workLocation: 'HQ - Floor 1', shiftId: 's1', shiftName: 'General Shift', status: 'ACTIVE',   avatar: null, salary: { basic: 72000, hra: 28800, specialAllowance: 14000, conveyance: 2880, medical: 1250, pfApplicable: true,  esiApplicable: false, professionalTax: true } },
  { id: 'e9',  employeeCode: 'EMP5678', firstName: 'Kavita',  lastName: 'Nair',      fullName: 'Kavita Nair',     email: 'kavita@nirantix.com',   phone: '+91 98765 43218', department: 'Design',       departmentId: 'd8', designation: 'UI/UX Designer',            designationId: 'dsg9', reportingManager: 'Marcus Thorne', reportingManagerId: 'e2', joiningDate: '2023-03-01', employeeType: 'FULL_TIME', workLocation: 'HQ - Floor 4', shiftId: 's1', shiftName: 'General Shift', status: 'ACTIVE',   avatar: null, salary: { basic: 60000, hra: 24000, specialAllowance: 11000, conveyance: 2400, medical: 1250, pfApplicable: true,  esiApplicable: true,  professionalTax: true } },
  { id: 'e10', employeeCode: 'EMP4321', firstName: 'Arjun',   lastName: 'Patel',     fullName: 'Arjun Patel',     email: 'arjun@nirantix.com',    phone: '+91 98765 43219', department: 'Operations',   departmentId: 'd4', designation: 'Operations Manager',        designationId: 'dsg10', reportingManager: null, reportingManagerId: null, joiningDate: '2021-09-17', employeeType: 'FULL_TIME', workLocation: 'HQ - Floor 5', shiftId: 's1', shiftName: 'General Shift', status: 'ACTIVE',   avatar: null, salary: { basic: 68000, hra: 27200, specialAllowance: 12500, conveyance: 2720, medical: 1250, pfApplicable: true,  esiApplicable: false, professionalTax: true } },
  { id: 'e11', employeeCode: 'EMP3456', firstName: 'Neha',    lastName: 'Gupta',     fullName: 'Neha Gupta',      email: 'neha@nirantix.com',     phone: '+91 98765 43220', department: 'HR',           departmentId: 'd3', designation: 'HR Executive',               designationId: 'dsg11', reportingManager: 'Sarah Jenkins', reportingManagerId: 'e3', joiningDate: '2023-06-12', employeeType: 'FULL_TIME', workLocation: 'HQ - Floor 2', shiftId: 's1', shiftName: 'General Shift', status: 'ACTIVE',   avatar: null, salary: { basic: 45000, hra: 18000, specialAllowance: 8500, conveyance: 1800, medical: 1250, pfApplicable: true, esiApplicable: true, professionalTax: true } },
  { id: 'e12', employeeCode: 'EMP2109', firstName: 'Vikram',  lastName: 'Das',       fullName: 'Vikram Das',      email: 'vikram@nirantix.com',   phone: '+91 98765 43221', department: 'Finance',      departmentId: 'd2', designation: 'Senior Accountant',         designationId: 'dsg12', reportingManager: 'Priya Sharma', reportingManagerId: 'e5', joiningDate: '2022-11-28', employeeType: 'FULL_TIME', workLocation: 'HQ - Floor 2', shiftId: 's1', shiftName: 'General Shift', status: 'ACTIVE',   avatar: null, salary: { basic: 55000, hra: 22000, specialAllowance: 10000, conveyance: 2200, medical: 1250, pfApplicable: true, esiApplicable: true, professionalTax: true } },
  { id: 'e13', employeeCode: 'EMP1890', firstName: 'Shreya',  lastName: 'Bose',      fullName: 'Shreya Bose',     email: 'shreya@nirantix.com',   phone: '+91 98765 43222', department: 'Marketing',    departmentId: 'd6', designation: 'Content Strategist',        designationId: 'dsg13', reportingManager: 'Ananya Singh', reportingManagerId: 'e7', joiningDate: '2023-08-07', employeeType: 'FULL_TIME', workLocation: 'HQ - Floor 1', shiftId: 's1', shiftName: 'General Shift', status: 'ACTIVE',   avatar: null, salary: { basic: 50000, hra: 20000, specialAllowance: 9000, conveyance: 2000, medical: 1250, pfApplicable: true, esiApplicable: true, professionalTax: true } },
  { id: 'e14', employeeCode: 'EMP1234', firstName: 'Rohan',   lastName: 'Kumar',     fullName: 'Rohan Kumar',     email: 'rohan@nirantix.com',    phone: '+91 98765 43223', department: 'Engineering', departmentId: 'd1', designation: 'Frontend Engineer',          designationId: 'dsg14', reportingManager: 'Elena Rodriguez', reportingManagerId: 'e1', joiningDate: '2024-01-15', employeeType: 'FULL_TIME', workLocation: 'Remote',       shiftId: 's1', shiftName: 'General Shift', status: 'ACTIVE',   avatar: null, salary: { basic: 55000, hra: 22000, specialAllowance: 10000, conveyance: 2200, medical: 1250, pfApplicable: true, esiApplicable: false, professionalTax: true } },
  { id: 'e15', employeeCode: 'EMP0987', firstName: 'Pooja',   lastName: 'Iyer',      fullName: 'Pooja Iyer',      email: 'pooja@nirantix.com',    phone: '+91 98765 43224', department: 'Sales',        departmentId: 'd5', designation: 'Account Executive',          designationId: 'dsg15', reportingManager: 'James Wilson', reportingManagerId: 'e8', joiningDate: '2023-11-01', employeeType: 'CONTRACT',  workLocation: 'HQ - Floor 1', shiftId: 's1', shiftName: 'General Shift', status: 'ACTIVE',   avatar: null, salary: { basic: 40000, hra: 16000, specialAllowance: 7500, conveyance: 1600, medical: 1250, pfApplicable: false, esiApplicable: true, professionalTax: false } },
  { id: 'e16', employeeCode: 'EMP0543', firstName: 'Amit',    lastName: 'Shah',      fullName: 'Amit Shah',       email: 'amit@nirantix.com',     phone: '+91 98765 43225', department: 'Operations',   departmentId: 'd4', designation: 'Operations Executive',       designationId: 'dsg16', reportingManager: 'Arjun Patel', reportingManagerId: 'e10', joiningDate: '2022-05-20', employeeType: 'FULL_TIME', workLocation: 'HQ - Floor 5', shiftId: 's2', shiftName: 'Morning Shift', status: 'ACTIVE',  avatar: null, salary: { basic: 48000, hra: 19200, specialAllowance: 8800, conveyance: 1920, medical: 1250, pfApplicable: true, esiApplicable: true, professionalTax: true } },
  { id: 'e17', employeeCode: 'EMP0210', firstName: 'Divya',   lastName: 'Krishnan',  fullName: 'Divya Krishnan',  email: 'divya@nirantix.com',    phone: '+91 98765 43226', department: 'Product',      departmentId: 'd7', designation: 'Business Analyst',           designationId: 'dsg17', reportingManager: 'Marcus Thorne', reportingManagerId: 'e2', joiningDate: '2023-04-03', employeeType: 'FULL_TIME', workLocation: 'HQ - Floor 4', shiftId: 's1', shiftName: 'General Shift', status: 'ACTIVE',   avatar: null, salary: { basic: 58000, hra: 23200, specialAllowance: 10500, conveyance: 2320, medical: 1250, pfApplicable: true, esiApplicable: false, professionalTax: true } },
  { id: 'e18', employeeCode: 'EMP0112', firstName: 'Suresh',  lastName: 'Babu',      fullName: 'Suresh Babu',     email: 'suresh@nirantix.com',   phone: '+91 98765 43227', department: 'Engineering', departmentId: 'd1', designation: 'Backend Engineer',           designationId: 'dsg18', reportingManager: 'Liam Peterson', reportingManagerId: 'e4', joiningDate: '2024-03-18', employeeType: 'FULL_TIME', workLocation: 'HQ - Floor 3', shiftId: 's1', shiftName: 'General Shift', status: 'ACTIVE',   avatar: null, salary: { basic: 60000, hra: 24000, specialAllowance: 11000, conveyance: 2400, medical: 1250, pfApplicable: true, esiApplicable: false, professionalTax: true } },
  { id: 'e19', employeeCode: 'EMP0067', firstName: 'Nisha',   lastName: 'Verma',     fullName: 'Nisha Verma',     email: 'nisha@nirantix.com',    phone: '+91 98765 43228', department: 'Design',       departmentId: 'd8', designation: 'Senior Designer',            designationId: 'dsg19', reportingManager: 'Kavita Nair', reportingManagerId: 'e9', joiningDate: '2022-12-01', employeeType: 'FULL_TIME', workLocation: 'HQ - Floor 4', shiftId: 's1', shiftName: 'General Shift', status: 'INACTIVE', avatar: null, salary: { basic: 62000, hra: 24800, specialAllowance: 11500, conveyance: 2480, medical: 1250, pfApplicable: true, esiApplicable: false, professionalTax: true } },
  { id: 'e20', employeeCode: 'EMP0034', firstName: 'Karthik', lastName: 'Reddy',     fullName: 'Karthik Reddy',   email: 'karthik@nirantix.com',  phone: '+91 98765 43229', department: 'Sales',        departmentId: 'd5', designation: 'Business Development',       designationId: 'dsg20', reportingManager: 'James Wilson', reportingManagerId: 'e8', joiningDate: '2024-06-10', employeeType: 'FULL_TIME', workLocation: 'HQ - Floor 1', shiftId: 's1', shiftName: 'General Shift', status: 'ACTIVE',   avatar: null, salary: { basic: 52000, hra: 20800, specialAllowance: 9500, conveyance: 2080, medical: 1250, pfApplicable: true, esiApplicable: true, professionalTax: true } },
]

// ─── Shifts ──────────────────────────────────────────────────────────────────
export const MOCK_SHIFTS: Shift[] = [
  { id: 's1', name: 'General Shift',  startTime: '09:30', endTime: '18:30', graceMinutes: 15, weeklyOff: ['Sunday'],              overtimeApplicable: true,  maxOvertimeHours: 2, assignedCount: 17 },
  { id: 's2', name: 'Morning Shift',  startTime: '07:00', endTime: '15:00', graceMinutes: 10, weeklyOff: ['Sunday'],              overtimeApplicable: false, maxOvertimeHours: 0, assignedCount: 2  },
  { id: 's3', name: 'Evening Shift',  startTime: '14:00', endTime: '22:00', graceMinutes: 10, weeklyOff: ['Sunday'],              overtimeApplicable: false, maxOvertimeHours: 0, assignedCount: 0  },
  { id: 's4', name: 'Night Shift',    startTime: '22:00', endTime: '06:00', graceMinutes: 15, weeklyOff: ['Saturday', 'Sunday'],  overtimeApplicable: false, maxOvertimeHours: 0, assignedCount: 1  },
]

// ─── Attendance Records (today) ───────────────────────────────────────────────
const TODAY = format(new Date(), 'yyyy-MM-dd')
const statusList: Array<{ status: any; checkIn: string | null; checkOut: string | null; workHours: number; lateMinutes: number }> = [
  { status: 'PRESENT',  checkIn: '09:22', checkOut: '18:45', workHours: 9.38, lateMinutes: 0  },
  { status: 'ON_LEAVE', checkIn: null,    checkOut: null,    workHours: 0,    lateMinutes: 0  },
  { status: 'PRESENT',  checkIn: '09:18', checkOut: '18:30', workHours: 9.20, lateMinutes: 0  },
  { status: 'PRESENT',  checkIn: '09:28', checkOut: '19:10', workHours: 9.70, lateMinutes: 0  },
  { status: 'LATE',     checkIn: '10:05', checkOut: '18:30', workHours: 8.42, lateMinutes: 20 },
  { status: 'PRESENT',  checkIn: '09:15', checkOut: '18:20', workHours: 9.08, lateMinutes: 0  },
  { status: 'PRESENT',  checkIn: '09:30', checkOut: '18:35', workHours: 9.08, lateMinutes: 0  },
  { status: 'ABSENT',   checkIn: null,    checkOut: null,    workHours: 0,    lateMinutes: 0  },
  { status: 'PRESENT',  checkIn: '09:40', checkOut: '18:30', workHours: 8.83, lateMinutes: 10 },
  { status: 'PRESENT',  checkIn: '09:25', checkOut: '18:45', workHours: 9.33, lateMinutes: 0  },
  { status: 'PRESENT',  checkIn: '09:20', checkOut: '18:30', workHours: 9.17, lateMinutes: 0  },
  { status: 'LATE',     checkIn: '10:15', checkOut: '18:30', workHours: 8.25, lateMinutes: 30 },
  { status: 'PRESENT',  checkIn: '09:33', checkOut: '18:40', workHours: 9.12, lateMinutes: 3  },
  { status: 'PRESENT',  checkIn: '09:12', checkOut: '18:25', workHours: 9.22, lateMinutes: 0  },
  { status: 'PRESENT',  checkIn: '09:45', checkOut: '18:30', workHours: 8.75, lateMinutes: 15 },
  { status: 'PRESENT',  checkIn: '09:25', checkOut: '15:05', workHours: 5.67, lateMinutes: 0  },
  { status: 'PRESENT',  checkIn: '09:30', checkOut: '18:32', workHours: 9.03, lateMinutes: 0  },
  { status: 'PRESENT',  checkIn: '09:28', checkOut: '18:30', workHours: 9.03, lateMinutes: 0  },
  { status: 'ABSENT',   checkIn: null,    checkOut: null,    workHours: 0,    lateMinutes: 0  },
  { status: 'PRESENT',  checkIn: '09:20', checkOut: '18:25', workHours: 9.08, lateMinutes: 0  },
]

export const MOCK_ATTENDANCE: AttendanceRecord[] = MOCK_EMPLOYEES.map((emp, i) => ({
  id: `att_${emp.id}`,
  employeeId: emp.id,
  employeeName: emp.fullName,
  employeeCode: emp.employeeCode,
  department: emp.department,
  avatar: emp.avatar,
  date: TODAY,
  ...statusList[i],
  overtimeMinutes: statusList[i].workHours > 9 ? Math.round((statusList[i].workHours - 9) * 60) : 0,
  shiftId: emp.shiftId,
  regularized: false,
}))

// ─── Attendance Stats ─────────────────────────────────────────────────────────
export const MOCK_ATTENDANCE_STATS: AttendanceStat = {
  totalEmployees: 20,
  presentToday: MOCK_ATTENDANCE.filter(a => ['PRESENT', 'LATE'].includes(a.status)).length,
  absentToday: MOCK_ATTENDANCE.filter(a => a.status === 'ABSENT').length,
  onLeave: MOCK_ATTENDANCE.filter(a => a.status === 'ON_LEAVE').length,
  lateToday: MOCK_ATTENDANCE.filter(a => a.status === 'LATE').length,
  attendancePercent: Math.round((MOCK_ATTENDANCE.filter(a => ['PRESENT', 'LATE'].includes(a.status)).length / 20) * 100),
  weeklyTrend: Array.from({ length: 7 }, (_, i) => {
    const d = subDays(new Date(), 6 - i)
    const label = format(d, 'EEE').toUpperCase()
    const present = 14 + Math.floor(Math.random() * 4)
    const leave = Math.floor(Math.random() * 3)
    const absent = 20 - present - leave
    return { day: label, present, absent, leave, percent: Math.round((present / 20) * 100) }
  }),
  departmentWise: [
    { department: 'Engineering', present: 5, total: 6,  percent: 83 },
    { department: 'Finance',     present: 2, total: 2,  percent: 100 },
    { department: 'HR',          present: 2, total: 2,  percent: 100 },
    { department: 'Operations',  present: 2, total: 2,  percent: 100 },
    { department: 'Sales',       present: 2, total: 3,  percent: 67  },
    { department: 'Marketing',   present: 2, total: 2,  percent: 100 },
    { department: 'Product',     present: 1, total: 2,  percent: 50  },
    { department: 'Design',      present: 1, total: 2,  percent: 50  },
  ],
  todayStatus: { onTime: 13, remote: 3, field: 1, inOfficePercent: 90 },
}

// ─── Regularization Requests ──────────────────────────────────────────────────
export const MOCK_REGULARIZATIONS: RegularizationRequest[] = [
  { id: 'reg1', employeeId: 'e8',  employeeName: 'James Wilson',    employeeCode: 'EMP8390', avatar: null, date: format(subDays(new Date(), 2), 'yyyy-MM-dd'), requestType: 'Missed Punch', requestedCheckIn: '09:15', requestedCheckOut: '18:30', reason: 'Forgot to punch out due to client meeting running late.', status: 'PENDING',  submittedAt: subDays(new Date(), 1).toISOString() },
  { id: 'reg2', employeeId: 'e1',  employeeName: 'Elena Rodriguez',  employeeCode: 'EMP8842', avatar: null, date: format(subDays(new Date(), 3), 'yyyy-MM-dd'), requestType: 'Device Error', requestedCheckIn: '09:20', requestedCheckOut: '18:45', reason: 'Biometric device was not working on that day.', status: 'PENDING',  submittedAt: subDays(new Date(), 2).toISOString() },
  { id: 'reg3', employeeId: 'e6',  employeeName: 'Rahul Mehta',      employeeCode: 'EMP6521', avatar: null, date: format(subDays(new Date(), 5), 'yyyy-MM-dd'), requestType: 'Work From Home', requestedCheckIn: '09:30', requestedCheckOut: '18:30', reason: 'Was working from home, forgot to mark attendance.', status: 'PENDING',  submittedAt: subDays(new Date(), 4).toISOString() },
  { id: 'reg4', employeeId: 'e9',  employeeName: 'Kavita Nair',      employeeCode: 'EMP5678', avatar: null, date: format(subDays(new Date(), 6), 'yyyy-MM-dd'), requestType: 'Late Punch', requestedCheckIn: '09:30', requestedCheckOut: '18:30', reason: 'Medical appointment in the morning.', status: 'APPROVED', submittedAt: subDays(new Date(), 5).toISOString(), approvedBy: 'Sarah Jenkins' },
  { id: 'reg5', employeeId: 'e14', employeeName: 'Rohan Kumar',       employeeCode: 'EMP1234', avatar: null, date: format(subDays(new Date(), 7), 'yyyy-MM-dd'), requestType: 'Missed Punch', requestedCheckIn: '09:30', requestedCheckOut: null,    reason: 'Internet issues, could not log attendance on portal.', status: 'REJECTED', submittedAt: subDays(new Date(), 6).toISOString(), rejectionReason: 'Insufficient justification provided.' },
]

// ─── Payroll ──────────────────────────────────────────────────────────────────
export const MOCK_PAYROLL_CYCLE: PayrollCycle = {
  id: 'pc1', month: 10, year: 2023, label: 'October 2023',
  status: 'PROCESSING', currentStep: 1, totalSteps: 4,
  totalPayout: 42000000, pendingReimb: 1200000, taxLiability: 8500000,
  headcount: 1248,
}

export const MOCK_PAYSLIPS: Payslip[] = [
  { id: 'ps1', employeeId: 'e1',  employeeName: 'Elena Rodriguez',  designation: 'Tech Lead',       department: 'Engineering', avatar: null, month: 9, year: 2023, monthLabel: 'Sep 2023', netSalary: 95000,  grossSalary: 128200, status: 'GENERATED' },
  { id: 'ps2', employeeId: 'e7',  employeeName: 'Marcus Sterling',  designation: 'Snr Designer',    department: 'Design',      avatar: null, month: 9, year: 2023, monthLabel: 'Sep 2023', netSalary: 110000, grossSalary: 148800, status: 'GENERATED' },
  { id: 'ps3', employeeId: 'e3',  employeeName: 'Sarah Chen',       designation: 'Product Manager', department: 'Product',     avatar: null, month: 9, year: 2023, monthLabel: 'Sep 2023', netSalary: 105000, grossSalary: 156250, status: 'GENERATED' },
  { id: 'ps4', employeeId: 'e4',  employeeName: 'Liam Peterson',    designation: 'Systems Lead',    department: 'Engineering', avatar: null, month: 9, year: 2023, monthLabel: 'Sep 2023', netSalary: 130000, grossSalary: 170000, status: 'GENERATED' },
  { id: 'ps5', employeeId: 'e5',  employeeName: 'Priya Sharma',     designation: 'Finance Manager', department: 'Finance',     avatar: null, month: 9, year: 2023, monthLabel: 'Sep 2023', netSalary: 89000,  grossSalary: 118250, status: 'GENERATED' },
]
