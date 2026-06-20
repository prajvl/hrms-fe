import { useEffect } from 'react'
import { useQuery, useMutation } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Loader2, Save } from 'lucide-react'
import { PageHeader } from '@/shared/components/PageHeader'
import { attendanceApi } from '@/services/attendance-api'
import { toast } from 'sonner'
import type { AttendancePolicy } from '@/types'

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

const policySchema = z.object({
  workWeekDays: z.array(z.string()).min(1, 'Select at least one work day'),
  workingHoursPerDay: z.coerce.number().min(1).max(24),
  fullDayMinHours: z.coerce.number().min(1).max(24),
  halfDayMinHours: z.coerce.number().min(0).max(12),
  graceMinutes: z.coerce.number().min(0).max(60),
  lateMarkEnabled: z.boolean(),
  halfDayAfterLateMarks: z.coerce.number().min(1).max(10),
  overtimeEnabled: z.boolean(),
  otThresholdMinutes: z.coerce.number().min(0),
  otRateMultiplier: z.coerce.number().min(1).max(5),
  autoCheckoutEnabled: z.boolean(),
  autoCheckoutTime: z.string(),
  autoCheckoutNotifyMinutes: z.coerce.number().min(0),
  biometricSyncEnabled: z.boolean(),
  syncIntervalMinutes: z.coerce.number().min(1),
  webhookUrl: z.string().optional(),
  deviceId: z.string().optional(),
})

type PolicyForm = z.infer<typeof policySchema>

function Section({ title, description, children }: { title: string; description?: string; children: React.ReactNode }) {
  return (
    <div className="card">
      <div className="mb-5">
        <h3 className="font-bold text-gray-900">{title}</h3>
        {description && <p className="text-sm text-gray-500 mt-0.5">{description}</p>}
      </div>
      <div className="space-y-4">{children}</div>
    </div>
  )
}

function Toggle({ label, description, checked, onChange }: { label: string; description?: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex items-start justify-between gap-4 cursor-pointer">
      <div>
        <p className="text-sm font-semibold text-gray-700">{label}</p>
        {description && <p className="text-xs text-gray-500 mt-0.5">{description}</p>}
      </div>
      <div
        onClick={() => onChange(!checked)}
        className={`relative flex-shrink-0 w-11 h-6 rounded-full transition-colors ${checked ? 'bg-primary' : 'bg-gray-200'}`}
      >
        <div className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-transform ${checked ? 'translate-x-6' : 'translate-x-1'}`} />
      </div>
    </label>
  )
}

export function PoliciesPage() {
  const { data, isLoading } = useQuery({ queryKey: ['attendance-policy'], queryFn: () => attendanceApi.getPolicy() })

  const { register, handleSubmit, watch, setValue, reset, formState: { errors } } = useForm<any>({
    resolver: zodResolver(policySchema),
    defaultValues: data?.data,
  })

  useEffect(() => {
    if (data?.data) reset(data.data)
  }, [data, reset])

  const updateMut = useMutation({
    mutationFn: (d: any) => attendanceApi.updatePolicy(d as AttendancePolicy),
    onSuccess: () => toast.success('Attendance policy updated successfully'),
    onError: () => toast.error('Failed to update policy'),
  })

  const workWeekDays = watch('workWeekDays') ?? []
  const lateMarkEnabled = watch('lateMarkEnabled')
  const overtimeEnabled = watch('overtimeEnabled')
  const autoCheckoutEnabled = watch('autoCheckoutEnabled')
  const biometricSyncEnabled = watch('biometricSyncEnabled')

  if (isLoading) {
    return (
      <div className="space-y-4 animate-fade-in">
        <PageHeader title="Attendance Policies" breadcrumbs={[{ label: 'Attendance', href: '/attendance' }, { label: 'Policies' }]} />
        {Array.from({ length: 4 }).map((_, i) => <div key={i} className="card h-40 bg-gray-50 animate-pulse" />)}
      </div>
    )
  }

  return (
    <div className="animate-fade-in">
      <PageHeader
        title="Attendance Policies"
        subtitle="Configure rules and thresholds for attendance management"
        breadcrumbs={[{ label: 'Attendance', href: '/attendance' }, { label: 'Policies' }]}
        actions={
          <button className="btn-primary" onClick={handleSubmit((d) => updateMut.mutate(d))} disabled={updateMut.isPending}>
            {updateMut.isPending ? <><Loader2 size={15} className="animate-spin" /> Saving...</> : <><Save size={15} /> Save Policy</>}
          </button>
        }
      />

      <div className="grid lg:grid-cols-2 gap-5">
        {/* Work Week */}
        <Section title="Work Week" description="Define which days are working days">
          <div>
            <label className="label mb-2">Working Days</label>
            <div className="flex flex-wrap gap-2">
              {DAYS.map((day) => (
                <button
                  type="button"
                  key={day}
                  onClick={() => {
                    const current = workWeekDays
                    if (current.includes(day)) setValue('workWeekDays', current.filter((d) => d !== day))
                    else setValue('workWeekDays', [...current, day])
                  }}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                    workWeekDays.includes(day) ? 'bg-primary text-white border-primary' : 'border-gray-200 text-gray-600 hover:border-primary hover:text-primary'
                  }`}
                >
                  {day.slice(0, 3)}
                </button>
              ))}
            </div>
            {errors.workWeekDays && <p className="text-xs text-red-500 mt-1">Select at least one work day</p>}
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="label">Work Hours/Day</label>
              <input type="number" {...register('workingHoursPerDay')} className="input" min="1" max="24" />
            </div>
            <div>
              <label className="label">Full Day Min Hours</label>
              <input type="number" {...register('fullDayMinHours')} className="input" min="1" />
            </div>
            <div>
              <label className="label">Half Day Min Hours</label>
              <input type="number" {...register('halfDayMinHours')} className="input" min="0" />
            </div>
          </div>
        </Section>

        {/* Late Mark */}
        <Section title="Late Mark Rules" description="Control how late arrivals are tracked">
          <Toggle
            label="Enable Late Mark"
            description="Mark employees as late if they check in after grace period"
            checked={lateMarkEnabled}
            onChange={(v) => setValue('lateMarkEnabled', v)}
          />
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Grace Period (minutes)</label>
              <input type="number" {...register('graceMinutes')} className="input" min="0" max="60" />
            </div>
            <div>
              <label className="label">Late Marks → Half Day</label>
              <input type="number" {...register('halfDayAfterLateMarks')} className="input" min="1" max="10" />
              <p className="text-xs text-gray-400 mt-1">After N late marks in a month</p>
            </div>
          </div>
        </Section>

        {/* Overtime */}
        <Section title="Overtime Settings" description="Configure overtime calculations">
          <Toggle
            label="Enable Overtime"
            description="Track and calculate overtime hours"
            checked={overtimeEnabled}
            onChange={(v) => setValue('overtimeEnabled', v)}
          />
          {overtimeEnabled && (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label">OT Threshold (minutes)</label>
                <input type="number" {...register('otThresholdMinutes')} className="input" min="0" />
                <p className="text-xs text-gray-400 mt-1">Work extra minutes before OT starts</p>
              </div>
              <div>
                <label className="label">OT Rate Multiplier</label>
                <input type="number" {...register('otRateMultiplier')} className="input" step="0.5" min="1" max="5" />
                <p className="text-xs text-gray-400 mt-1">e.g. 1.5x = time and a half</p>
              </div>
            </div>
          )}
        </Section>

        {/* Auto Checkout */}
        <Section title="Auto Checkout" description="Automatically record checkout time">
          <Toggle
            label="Enable Auto Checkout"
            description="System will auto-checkout employees at specified time"
            checked={autoCheckoutEnabled}
            onChange={(v) => setValue('autoCheckoutEnabled', v)}
          />
          {autoCheckoutEnabled && (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label">Auto Checkout Time</label>
                <input type="time" {...register('autoCheckoutTime')} className="input" />
              </div>
              <div>
                <label className="label">Notify Before (minutes)</label>
                <input type="number" {...register('autoCheckoutNotifyMinutes')} className="input" min="0" />
              </div>
            </div>
          )}
        </Section>

        {/* Biometric Sync */}
        <Section title="Biometric Integration" description="Sync with biometric device for automated attendance">
          <Toggle
            label="Enable Biometric Sync"
            description="Auto-import check-in/out from biometric device"
            checked={biometricSyncEnabled}
            onChange={(v) => setValue('biometricSyncEnabled', v)}
          />
          {biometricSyncEnabled && (
            <div className="space-y-3">
              <div>
                <label className="label">Device ID</label>
                <input {...register('deviceId')} className="input" placeholder="e.g. BIO-HQ-001" />
              </div>
              <div>
                <label className="label">Webhook URL</label>
                <input {...register('webhookUrl')} className="input" placeholder="https://..." />
              </div>
              <div>
                <label className="label">Sync Interval (minutes)</label>
                <input type="number" {...register('syncIntervalMinutes')} className="input" min="1" />
              </div>
            </div>
          )}
        </Section>
      </div>

      <div className="mt-5 flex justify-end">
        <button className="btn-primary px-8" onClick={handleSubmit((d) => updateMut.mutate(d))} disabled={updateMut.isPending}>
          {updateMut.isPending ? <><Loader2 size={15} className="animate-spin" /> Saving Policy...</> : <><Save size={15} /> Save All Changes</>}
        </button>
      </div>
    </div>
  )
}
