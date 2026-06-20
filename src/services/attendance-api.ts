import type { AttendanceRecord, AttendanceStat, RegularizationRequest, Shift, AttendancePolicy, ApiResponse, PaginatedResponse } from '@/types'
import { MOCK_ATTENDANCE, MOCK_ATTENDANCE_STATS, MOCK_REGULARIZATIONS, MOCK_SHIFTS } from './mock-data'

const delay = (ms = 400) => new Promise((r) => setTimeout(r, ms + Math.random() * 200))

let regularizations = [...MOCK_REGULARIZATIONS]
let shifts = [...MOCK_SHIFTS]

const DEFAULT_POLICY: AttendancePolicy = {
  workWeekDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
  workingHoursPerDay: 9,
  fullDayMinHours: 8,
  halfDayMinHours: 4,
  graceMinutes: 15,
  lateMarkEnabled: true,
  halfDayAfterLateMarks: 3,
  overtimeEnabled: true,
  otThresholdMinutes: 30,
  otRateMultiplier: 1.5,
  autoCheckoutEnabled: false,
  autoCheckoutTime: '22:00',
  autoCheckoutNotifyMinutes: 15,
  biometricSyncEnabled: false,
  syncIntervalMinutes: 5,
  webhookUrl: '',
  deviceId: '',
}

let policy = { ...DEFAULT_POLICY }

export const attendanceApi = {
  async getDashboardStats(): Promise<ApiResponse<AttendanceStat>> {
    await delay()
    return { success: true, data: MOCK_ATTENDANCE_STATS }
  },

  async getDailyAttendance(filters: { date?: string; department?: string; status?: string; search?: string; page?: number; limit?: number } = {}): Promise<PaginatedResponse<AttendanceRecord>> {
    await delay()
    let data = [...MOCK_ATTENDANCE]

    if (filters.department && filters.department !== 'all') {
      data = data.filter((a) => a.department === filters.department)
    }
    if (filters.status && filters.status !== 'all') {
      data = data.filter((a) => a.status === filters.status)
    }
    if (filters.search) {
      const q = filters.search.toLowerCase()
      data = data.filter((a) => a.employeeName.toLowerCase().includes(q) || a.employeeCode.toLowerCase().includes(q))
    }

    const page = filters.page ?? 1
    const limit = filters.limit ?? 10
    const start = (page - 1) * limit

    return {
      success: true,
      data: data.slice(start, start + limit),
      pagination: { page, pageSize: limit, totalRecords: data.length, totalPages: Math.ceil(data.length / limit), hasMore: start + limit < data.length },
    }
  },

  async getRegularizations(status?: string): Promise<PaginatedResponse<RegularizationRequest>> {
    await delay()
    let data = [...regularizations]
    if (status && status !== 'all') {
      data = data.filter((r) => r.status === status)
    }
    return {
      success: true,
      data,
      pagination: { page: 1, pageSize: data.length, totalRecords: data.length, totalPages: 1, hasMore: false },
    }
  },

  async approveRegularization(id: string): Promise<ApiResponse<RegularizationRequest>> {
    await delay(500)
    const idx = regularizations.findIndex((r) => r.id === id)
    if (idx === -1) throw new Error('Not found')
    regularizations[idx] = { ...regularizations[idx], status: 'APPROVED', approvedBy: 'Admin User' }
    return { success: true, data: regularizations[idx], message: 'Regularization approved' }
  },

  async rejectRegularization(id: string, reason: string): Promise<ApiResponse<RegularizationRequest>> {
    await delay(500)
    const idx = regularizations.findIndex((r) => r.id === id)
    if (idx === -1) throw new Error('Not found')
    regularizations[idx] = { ...regularizations[idx], status: 'REJECTED', rejectionReason: reason }
    return { success: true, data: regularizations[idx], message: 'Regularization rejected' }
  },

  async getShifts(): Promise<ApiResponse<Shift[]>> {
    await delay()
    return { success: true, data: shifts }
  },

  async createShift(data: Omit<Shift, 'id' | 'assignedCount'>): Promise<ApiResponse<Shift>> {
    await delay(500)
    const newShift: Shift = { ...data, id: `s${Date.now()}`, assignedCount: 0 }
    shifts.push(newShift)
    return { success: true, data: newShift, message: 'Shift created successfully' }
  },

  async updateShift(id: string, data: Partial<Shift>): Promise<ApiResponse<Shift>> {
    await delay(500)
    const idx = shifts.findIndex((s) => s.id === id)
    if (idx === -1) throw new Error('Shift not found')
    shifts[idx] = { ...shifts[idx], ...data }
    return { success: true, data: shifts[idx], message: 'Shift updated' }
  },

  async deleteShift(id: string): Promise<ApiResponse<null>> {
    await delay(400)
    shifts = shifts.filter((s) => s.id !== id)
    return { success: true, data: null, message: 'Shift deleted' }
  },

  async getPolicy(): Promise<ApiResponse<AttendancePolicy>> {
    await delay()
    return { success: true, data: policy }
  },

  async updatePolicy(data: AttendancePolicy): Promise<ApiResponse<AttendancePolicy>> {
    await delay(500)
    policy = { ...data }
    return { success: true, data: policy, message: 'Policy updated successfully' }
  },
}
