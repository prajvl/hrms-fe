import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  CheckCircle, Clock, DollarSign, Users, Download, PlayCircle, ChevronRight, Loader2,
} from 'lucide-react'
import { PageHeader } from '@/shared/components/PageHeader'
import { Avatar } from '@/shared/components/Avatar'
import { StatCard } from '@/shared/components/StatCard'
import { StatCardSkeleton } from '@/shared/components/SkeletonLoader'
import { payrollApi } from '@/services/payroll-api'
import { formatCurrencyFull } from '@/shared/lib/formatters'
import { cn } from '@/shared/lib/utils'
import { toast } from 'sonner'

const STEPS = [
  { label: 'Data Collection',    description: 'Sync attendance, leaves, and expenses' },
  { label: 'Calculation',        description: 'Run gross salary, deductions, and net pay' },
  { label: 'Review & Verify',    description: 'HR reviews and verifies computations' },
  { label: 'Approve',            description: 'Finance or manager approval' },
  { label: 'Disburse',           description: 'Bank transfer and payslip distribution' },
]

export function PayrollPage() {
  const qc = useQueryClient()
  const [selectedTab, setSelectedTab] = useState<'run' | 'payslips'>('run')

  const { data: cycleData, isLoading: cycleLoading } = useQuery({ queryKey: ['payroll-cycle'], queryFn: () => payrollApi.getCurrentCycle() })
  const { data: payslipsData, isLoading: payslipsLoading } = useQuery({ queryKey: ['payslips'], queryFn: () => payrollApi.getPayslips() })

  const advanceMut = useMutation({
    mutationFn: () => payrollApi.advanceStep(),
    onSuccess: () => { toast.success('Step completed!'); qc.invalidateQueries({ queryKey: ['payroll-cycle'] }) },
    onError: () => toast.error('Failed to advance step'),
  })

  const downloadMut = useMutation({
    mutationFn: (id: string) => payrollApi.downloadPayslip(id),
    onSuccess: () => toast.success('Payslip ready for download'),
    onError: () => toast.error('Download failed'),
  })

  const cycle = cycleData?.data
  const payslips = payslipsData?.data ?? []
  const isComplete = cycle?.status === 'APPROVED' || cycle?.status === 'DISBURSED'

  return (
    <div className="animate-fade-in">
      <PageHeader
        title="Payroll"
        subtitle="Manage payroll processing cycles and payslips"
        breadcrumbs={[{ label: 'Payroll' }]}
      />

      {/* Summary stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {cycleLoading ? Array.from({ length: 4 }).map((_, i) => <StatCardSkeleton key={i} />) : (
          <>
            <StatCard title="Total Payout" value={formatCurrencyFull(cycle?.totalPayout ?? 0)} icon={DollarSign} variant="default" />
            <StatCard title="Headcount" value={cycle?.headcount ?? 0} icon={Users} variant="success" />
            <StatCard title="Tax Liability" value={formatCurrencyFull(cycle?.taxLiability ?? 0)} icon={DollarSign} variant="warning" />
            <StatCard title="Pending Reimb." value={formatCurrencyFull(cycle?.pendingReimb ?? 0)} icon={Clock} variant="info" />
          </>
        )}
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1 bg-gray-100 p-1 rounded-xl w-fit mb-5">
        {([['run', 'Payroll Run'], ['payslips', 'Payslips']] as const).map(([key, label]) => (
          <button
            key={key}
            onClick={() => setSelectedTab(key)}
            className={cn('px-5 py-2 rounded-lg text-sm font-semibold transition-all', selectedTab === key ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700')}
          >
            {label}
          </button>
        ))}
      </div>

      {selectedTab === 'run' && (
        <div className="grid lg:grid-cols-5 gap-5">
          {/* Progress Stepper */}
          <div className="lg:col-span-3 card">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="font-bold text-gray-900">{cycle?.label} Payroll Cycle</h3>
                <p className="text-sm text-gray-500 mt-0.5">
                  Step {cycle?.currentStep ?? 0} of {cycle?.totalSteps ?? 5}
                </p>
              </div>
              <span className={cn(
                'px-3 py-1 rounded-full text-xs font-bold',
                cycle?.status === 'PROCESSING' ? 'bg-amber-50 text-amber-600' :
                cycle?.status === 'APPROVED' ? 'bg-green-50 text-green-600' :
                cycle?.status === 'DISBURSED' ? 'bg-primary-50 text-primary' :
                'bg-gray-100 text-gray-600',
              )}>
                {cycle?.status ?? 'DRAFT'}
              </span>
            </div>

            {/* Steps */}
            <div className="space-y-3">
              {STEPS.map((step, i) => {
                const stepNum = i + 1
                const isDone = (cycle?.currentStep ?? 0) > stepNum
                const isCurrent = (cycle?.currentStep ?? 0) === stepNum
                const isLocked = (cycle?.currentStep ?? 0) < stepNum

                return (
                  <div key={step.label} className={cn('flex items-center gap-4 p-4 rounded-2xl transition-colors', isCurrent ? 'bg-primary-50 border border-primary/20' : isDone ? 'bg-green-50' : 'bg-gray-50')}>
                    <div className={cn(
                      'w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 font-bold text-sm',
                      isDone ? 'bg-green-500 text-white' : isCurrent ? 'bg-primary text-white' : 'bg-gray-200 text-gray-400',
                    )}>
                      {isDone ? <CheckCircle size={18} /> : stepNum}
                    </div>
                    <div className="flex-1">
                      <p className={cn('text-sm font-semibold', isCurrent ? 'text-primary' : isDone ? 'text-green-700' : 'text-gray-400')}>
                        {step.label}
                      </p>
                      <p className="text-xs text-gray-500">{step.description}</p>
                    </div>
                    {isCurrent && (
                      <span className="text-[10px] bg-primary text-white px-2 py-0.5 rounded-full font-semibold">CURRENT</span>
                    )}
                    {isDone && (
                      <CheckCircle size={16} className="text-green-500" />
                    )}
                  </div>
                )
              })}
            </div>

            {/* Progress bar */}
            <div className="mt-5">
              <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-primary rounded-full transition-all duration-700"
                  style={{ width: `${((cycle?.currentStep ?? 0) / (cycle?.totalSteps ?? 5)) * 100}%` }}
                />
              </div>
              <p className="text-xs text-gray-500 text-right mt-1">{Math.round(((cycle?.currentStep ?? 0) / (cycle?.totalSteps ?? 5)) * 100)}% complete</p>
            </div>

            {!isComplete && (
              <button
                className="btn-primary w-full mt-5 py-3"
                onClick={() => advanceMut.mutate()}
                disabled={advanceMut.isPending}
              >
                {advanceMut.isPending ? (
                  <><Loader2 size={16} className="animate-spin" /> Processing...</>
                ) : (
                  <><PlayCircle size={16} /> Advance to Next Step</>
                )}
              </button>
            )}

            {isComplete && (
              <div className="mt-5 bg-green-50 rounded-2xl p-4 flex items-center gap-3">
                <CheckCircle size={24} className="text-green-500" />
                <div>
                  <p className="font-bold text-green-800">Payroll Completed</p>
                  <p className="text-sm text-green-600">Payslips have been distributed to all employees.</p>
                </div>
              </div>
            )}
          </div>

          {/* Cycle Summary */}
          <div className="lg:col-span-2 space-y-5">
            <div className="card">
              <h3 className="font-bold text-gray-900 mb-4">Cycle Summary</h3>
              <dl className="space-y-3">
                {[
                  { label: 'Period', value: cycle?.label },
                  { label: 'Headcount', value: `${cycle?.headcount} employees` },
                  { label: 'Gross Payout', value: formatCurrencyFull(cycle?.totalPayout ?? 0) },
                  { label: 'Tax Deduction', value: formatCurrencyFull(cycle?.taxLiability ?? 0) },
                  { label: 'Net Payout', value: formatCurrencyFull((cycle?.totalPayout ?? 0) - (cycle?.taxLiability ?? 0)) },
                  { label: 'Pending Reimb.', value: formatCurrencyFull(cycle?.pendingReimb ?? 0) },
                ].map(({ label, value }) => (
                  <div key={label} className="flex items-center justify-between">
                    <dt className="text-sm text-gray-500">{label}</dt>
                    <dd className="text-sm font-semibold text-gray-900">{value}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="card bg-gradient-to-br from-primary to-[#4129A8] text-white">
              <p className="text-white/70 text-xs font-semibold uppercase tracking-wide mb-1">Total Net Disbursement</p>
              <p className="text-3xl font-bold mb-2">{formatCurrencyFull((cycle?.totalPayout ?? 0) - (cycle?.taxLiability ?? 0))}</p>
              <p className="text-white/60 text-sm">{cycle?.headcount} employees • {cycle?.label}</p>
            </div>
          </div>
        </div>
      )}

      {selectedTab === 'payslips' && (
        <div className="card overflow-hidden p-0">
          {payslipsLoading ? (
            <div className="p-6 space-y-4">
              {Array.from({ length: 5 }).map((_, i) => <div key={i} className="h-16 bg-gray-50 rounded-xl animate-pulse" />)}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-100 bg-gray-50/60">
                    {['Employee', 'Department', 'Period', 'Gross Salary', 'Net Salary', 'Status', ''].map((h) => (
                      <th key={h} className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wide px-5 py-3.5">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {payslips.map((ps) => (
                    <tr key={ps.id} className="border-b border-gray-50 hover:bg-gray-50/60 transition-colors">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <Avatar name={ps.employeeName} size="sm" />
                          <div>
                            <p className="text-sm font-semibold text-gray-900">{ps.employeeName}</p>
                            <p className="text-xs text-gray-400">{ps.designation}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4 text-sm text-gray-600">{ps.department}</td>
                      <td className="px-5 py-4 text-sm text-gray-600">{ps.monthLabel}</td>
                      <td className="px-5 py-4 text-sm font-semibold text-gray-900">{formatCurrencyFull(ps.grossSalary)}</td>
                      <td className="px-5 py-4 text-sm font-bold text-primary">{formatCurrencyFull(ps.netSalary)}</td>
                      <td className="px-5 py-4">
                        <span className={cn('px-2.5 py-1 rounded-full text-xs font-semibold', ps.status === 'GENERATED' ? 'bg-green-50 text-green-700' : 'bg-amber-50 text-amber-700')}>
                          {ps.status}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <button
                          onClick={() => downloadMut.mutate(ps.id)}
                          disabled={downloadMut.isPending}
                          className="flex items-center gap-1.5 text-xs text-primary font-semibold hover:underline"
                        >
                          <Download size={13} />
                          {downloadMut.isPending ? 'Loading...' : 'Download'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
