import type { Employee, PaginatedResponse, ApiResponse } from '@/types'
import { MOCK_EMPLOYEES } from './mock-data'

const delay = (ms = 400) => new Promise((r) => setTimeout(r, ms + Math.random() * 200))

export interface EmployeeFilters {
  search?: string
  department?: string
  status?: string
  employeeType?: string
  page?: number
  limit?: number
}

export const employeeApi = {
  async getEmployees(filters: EmployeeFilters = {}): Promise<PaginatedResponse<Employee>> {
    await delay()
    let data = [...MOCK_EMPLOYEES]

    if (filters.search) {
      const q = filters.search.toLowerCase()
      data = data.filter(
        (e) =>
          e.fullName.toLowerCase().includes(q) ||
          e.employeeCode.toLowerCase().includes(q) ||
          e.email.toLowerCase().includes(q) ||
          e.department.toLowerCase().includes(q),
      )
    }
    if (filters.department && filters.department !== 'all') {
      data = data.filter((e) => e.department === filters.department)
    }
    if (filters.status && filters.status !== 'all') {
      data = data.filter((e) => e.status === filters.status)
    }
    if (filters.employeeType && filters.employeeType !== 'all') {
      data = data.filter((e) => e.employeeType === filters.employeeType)
    }

    const page = filters.page ?? 1
    const limit = filters.limit ?? 10
    const totalRecords = data.length
    const start = (page - 1) * limit
    const paged = data.slice(start, start + limit)

    return {
      success: true,
      data: paged,
      pagination: {
        page,
        pageSize: limit,
        totalRecords,
        totalPages: Math.ceil(totalRecords / limit),
        hasMore: start + limit < totalRecords,
      },
    }
  },

  async getEmployee(id: string): Promise<ApiResponse<Employee>> {
    await delay()
    const emp = MOCK_EMPLOYEES.find((e) => e.id === id)
    if (!emp) throw new Error('Employee not found')
    return { success: true, data: emp }
  },

  async createEmployee(data: Partial<Employee>): Promise<ApiResponse<Employee>> {
    await delay(600)
    const newEmp: Employee = {
      id: `e${Date.now()}`,
      employeeCode: `EMP${Math.floor(Math.random() * 9000) + 1000}`,
      firstName: data.firstName ?? '',
      lastName: data.lastName ?? '',
      fullName: `${data.firstName ?? ''} ${data.lastName ?? ''}`.trim(),
      email: data.email ?? '',
      phone: data.phone ?? '',
      department: data.department ?? '',
      departmentId: data.departmentId ?? '',
      designation: data.designation ?? '',
      designationId: data.designationId ?? '',
      reportingManager: null,
      reportingManagerId: null,
      joiningDate: data.joiningDate ?? new Date().toISOString().split('T')[0],
      employeeType: data.employeeType ?? 'FULL_TIME',
      workLocation: data.workLocation ?? 'HQ',
      shiftId: data.shiftId ?? 's1',
      shiftName: data.shiftName ?? 'General Shift',
      status: 'ACTIVE',
      avatar: null,
      salary: data.salary ?? { basic: 0, hra: 0, specialAllowance: 0, conveyance: 0, medical: 0, pfApplicable: true, esiApplicable: false, professionalTax: true },
    }
    MOCK_EMPLOYEES.unshift(newEmp)
    return { success: true, data: newEmp, message: 'Employee created successfully' }
  },

  async getDepartments(): Promise<ApiResponse<string[]>> {
    await delay(200)
    const depts = [...new Set(MOCK_EMPLOYEES.map((e) => e.department))].sort()
    return { success: true, data: depts }
  },
}
