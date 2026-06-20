import type { PayrollCycle, Payslip, ApiResponse } from '@/types'
import { MOCK_PAYROLL_CYCLE, MOCK_PAYSLIPS } from './mock-data'

const delay = (ms = 400) => new Promise((r) => setTimeout(r, ms + Math.random() * 200))

let cycle = { ...MOCK_PAYROLL_CYCLE }

export const payrollApi = {
  async getCurrentCycle(): Promise<ApiResponse<PayrollCycle>> {
    await delay()
    return { success: true, data: cycle }
  },

  async advanceStep(): Promise<ApiResponse<PayrollCycle>> {
    await delay(1200)
    if (cycle.currentStep < cycle.totalSteps) {
      cycle = { ...cycle, currentStep: cycle.currentStep + 1 }
    } else {
      cycle = { ...cycle, status: 'APPROVED' }
    }
    return { success: true, data: cycle, message: 'Step completed' }
  },

  async getPayslips(): Promise<ApiResponse<Payslip[]>> {
    await delay()
    return { success: true, data: MOCK_PAYSLIPS }
  },

  async downloadPayslip(_id: string): Promise<ApiResponse<{ url: string }>> {
    await delay(800)
    return { success: true, data: { url: '#' }, message: 'Payslip ready for download' }
  },
}
