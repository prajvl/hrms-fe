import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Plus, Edit2, Trash2, Users, Clock, Loader2 } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { PageHeader } from '@/shared/components/PageHeader'
import { EmptyState } from '@/shared/components/EmptyState'
import { ConfirmDialog } from '@/shared/components/Modal'
import { Drawer } from '@/shared/components/Drawer'
import { attendanceApi } from '@/services/attendance-api'
import { toast } from 'sonner'
import type { Shift } from '@/types'

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

const shiftSchema = z.object({
  name: z.string().min(2, 'Name required'),
  startTime: z.string().min(1, 'Start time required'),
  endTime: z.string().min(1, 'End time required'),
  graceMinutes: z.coerce.number().min(0).max(60),
  overtimeApplicable: z.boolean(),
  maxOvertimeHours: z.coerce.number().min(0).max(12),
  weeklyOff: z.array(z.string()).min(1, 'Select at least one off day'),
})

type ShiftForm = z.infer<typeof shiftSchema>

function ShiftCard({ shift, onEdit, onDelete }: { shift: Shift; onEdit: () => void; onDelete: () => void }) {
  return (
    <div className="card group hover:shadow-card-hover transition-all">
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="font-bold text-gray-900 text-base">{shift.name}</h3>
          <p className="text-xs text-gray-500 mt-0.5">
            {shift.weeklyOff.join(', ')} off
          </p>
        </div>
        <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
          <button onClick={onEdit} className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-primary-50 text-gray-400 hover:text-primary transition-colors">
            <Edit2 size={14} />
          </button>
          <button onClick={onDelete} className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-red-50 text-gray-400 hover:text-red-500 transition-colors">
            <Trash2 size={14} />
          </button>
        </div>
      </div>

      <div className="flex items-center gap-2 mb-4">
        <div className="bg-primary-50 rounded-xl px-4 py-2.5 text-center flex-1">
          <p className="text-[10px] text-gray-500 uppercase font-semibold mb-0.5">Start</p>
          <p className="text-xl font-bold text-primary">{shift.startTime}</p>
        </div>
        <div className="w-6 h-px bg-gray-200" />
        <div className="bg-gray-50 rounded-xl px-4 py-2.5 text-center flex-1">
          <p className="text-[10px] text-gray-500 uppercase font-semibold mb-0.5">End</p>
          <p className="text-xl font-bold text-gray-700">{shift.endTime}</p>
        </div>
      </div>

      <div className="flex items-center justify-between text-sm">
        <div className="flex items-center gap-1.5 text-gray-500">
          <Clock size={14} />
          <span>{shift.graceMinutes}m grace</span>
        </div>
        <div className="flex items-center gap-1.5 text-gray-500">
          <Users size={14} />
          <span>{shift.assignedCount} assigned</span>
        </div>
        {shift.overtimeApplicable && (
          <span className="text-xs text-primary font-semibold bg-primary-50 px-2 py-0.5 rounded-full">OT Enabled</span>
        )}
      </div>
    </div>
  )
}

export function ShiftsPage() {
  const qc = useQueryClient()
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [editingShift, setEditingShift] = useState<Shift | null>(null)
  const [deleteId, setDeleteId] = useState<string | null>(null)

  const { data, isLoading } = useQuery({ queryKey: ['shifts'], queryFn: () => attendanceApi.getShifts() })

  const form = useForm<any>({
    resolver: zodResolver(shiftSchema),
    defaultValues: { name: '', startTime: '09:30', endTime: '18:30', graceMinutes: 15, overtimeApplicable: false, maxOvertimeHours: 2, weeklyOff: ['Sunday'] },
  })

  const createMut = useMutation({
    mutationFn: (d: ShiftForm) => attendanceApi.createShift(d as any),
    onSuccess: () => { toast.success('Shift created'); qc.invalidateQueries({ queryKey: ['shifts'] }); closeDrawer() },
    onError: () => toast.error('Failed to create shift'),
  })

  const updateMut = useMutation({
    mutationFn: ({ id, d }: { id: string; d: ShiftForm }) => attendanceApi.updateShift(id, d as any),
    onSuccess: () => { toast.success('Shift updated'); qc.invalidateQueries({ queryKey: ['shifts'] }); closeDrawer() },
    onError: () => toast.error('Failed to update shift'),
  })

  const deleteMut = useMutation({
    mutationFn: (id: string) => attendanceApi.deleteShift(id),
    onSuccess: () => { toast.success('Shift deleted'); qc.invalidateQueries({ queryKey: ['shifts'] }); setDeleteId(null) },
    onError: () => toast.error('Failed to delete shift'),
  })

  const openCreate = () => {
    setEditingShift(null)
    form.reset({ name: '', startTime: '09:30', endTime: '18:30', graceMinutes: 15, overtimeApplicable: false, maxOvertimeHours: 2, weeklyOff: ['Sunday'] })
    setDrawerOpen(true)
  }

  const openEdit = (shift: Shift) => {
    setEditingShift(shift)
    form.reset({ name: shift.name, startTime: shift.startTime, endTime: shift.endTime, graceMinutes: shift.graceMinutes, overtimeApplicable: shift.overtimeApplicable, maxOvertimeHours: shift.maxOvertimeHours, weeklyOff: shift.weeklyOff })
    setDrawerOpen(true)
  }

  const closeDrawer = () => { setDrawerOpen(false); setEditingShift(null) }

  const onSubmit = (d: any) => {
    if (editingShift) updateMut.mutate({ id: editingShift.id, d })
    else createMut.mutate(d)
  }

  const weeklyOff = form.watch('weeklyOff') ?? []

  const shifts = data?.data ?? []
  const isPending = createMut.isPending || updateMut.isPending

  return (
    <div className="animate-fade-in">
      <PageHeader
        title="Shift Management"
        subtitle={`${shifts.length} shifts configured`}
        breadcrumbs={[{ label: 'Attendance', href: '/attendance' }, { label: 'Shifts' }]}
        actions={
          <button className="btn-primary" onClick={openCreate}>
            <Plus size={16} /> Add Shift
          </button>
        }
      />

      {isLoading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => <div key={i} className="card h-48 bg-gray-50 animate-pulse" />)}
        </div>
      ) : shifts.length === 0 ? (
        <EmptyState icon={Clock} title="No shifts configured" description="Create shifts to assign to employees." action={<button className="btn-primary" onClick={openCreate}>Add Shift</button>} />
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {shifts.map((shift) => (
            <ShiftCard key={shift.id} shift={shift} onEdit={() => openEdit(shift)} onDelete={() => setDeleteId(shift.id)} />
          ))}
          <button
            onClick={openCreate}
            className="border-2 border-dashed border-gray-200 rounded-2xl flex flex-col items-center justify-center gap-2 p-8 text-gray-400 hover:border-primary hover:text-primary transition-colors"
          >
            <Plus size={24} />
            <span className="text-sm font-semibold">Add New Shift</span>
          </button>
        </div>
      )}

      {/* Shift Drawer */}
      <Drawer
        open={drawerOpen}
        onClose={closeDrawer}
        title={editingShift ? 'Edit Shift' : 'Create Shift'}
        description="Configure shift timings, grace period, and weekly off days"
        footer={
          <div className="flex gap-3">
            <button className="btn-outline flex-1" onClick={closeDrawer}>Cancel</button>
            <button className="btn-primary flex-1" onClick={form.handleSubmit(onSubmit)} disabled={isPending}>
              {isPending ? <><Loader2 size={15} className="animate-spin" /> Saving...</> : (editingShift ? 'Update Shift' : 'Create Shift')}
            </button>
          </div>
        }
      >
        <form className="space-y-4">
          <div>
            <label className="label">Shift Name *</label>
            <input {...form.register('name')} className="input" placeholder="e.g. General Shift" />
            <p className="text-xs text-red-500 mt-1">{form.formState.errors.name?.message as string}</p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Start Time *</label>
              <input type="time" {...form.register('startTime')} className="input" />
            </div>
            <div>
              <label className="label">End Time *</label>
              <input type="time" {...form.register('endTime')} className="input" />
            </div>
          </div>

          <div>
            <label className="label">Grace Period (minutes)</label>
            <input type="number" {...form.register('graceMinutes')} className="input" min="0" max="60" />
          </div>

          <div>
            <label className="label mb-2">Weekly Off Days *</label>
            <div className="flex flex-wrap gap-2">
              {DAYS.map((day) => (
                <button
                  type="button"
                  key={day}
                  onClick={() => {
                    const current = weeklyOff
                    if (current.includes(day)) form.setValue('weeklyOff', current.filter((d) => d !== day))
                    else form.setValue('weeklyOff', [...current, day])
                  }}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                    weeklyOff.includes(day) ? 'bg-primary text-white border-primary' : 'border-gray-200 text-gray-600 hover:border-primary hover:text-primary'
                  }`}
                >
                  {day.slice(0, 3)}
                </button>
              ))}
            </div>
            <p className="text-xs text-red-500 mt-1">{form.formState.errors.weeklyOff?.message as string}</p>
          </div>

          <div className="space-y-3 pt-2 border-t border-gray-100">
            <label className="flex items-center gap-3 cursor-pointer">
              <input type="checkbox" {...form.register('overtimeApplicable')} className="w-4 h-4 accent-primary rounded" />
              <div>
                <span className="text-sm font-semibold text-gray-700">Overtime Applicable</span>
                <p className="text-xs text-gray-500">Allow recording overtime hours for this shift</p>
              </div>
            </label>
            {form.watch('overtimeApplicable') && (
              <div>
                <label className="label">Max Overtime Hours/Day</label>
                <input type="number" {...form.register('maxOvertimeHours')} className="input" min="0" max="12" />
              </div>
            )}
          </div>
        </form>
      </Drawer>

      <ConfirmDialog
        open={!!deleteId}
        onConfirm={() => { if (deleteId) deleteMut.mutate(deleteId); }}
        onCancel={() => setDeleteId(null)}
        title="Delete Shift"
        description="Are you sure you want to delete this shift? Employees assigned to this shift will need to be reassigned."
        confirmLabel="Delete"
        variant="danger"
        isLoading={deleteMut.isPending}
      />
    </div>
  )
}
