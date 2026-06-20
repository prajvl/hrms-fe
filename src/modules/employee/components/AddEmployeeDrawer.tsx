import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Check, ChevronRight, Loader2 } from 'lucide-react'
import { Drawer } from '@/shared/components/Drawer'
import { employeeApi } from '@/services/employee-api'
import { cn } from '@/shared/lib/utils'
import { toast } from 'sonner'

const STEPS = ['Personal', 'Contact', 'Employment', 'Salary', 'Review']

const personalSchema = z.object({
  firstName: z.string().min(2),
  lastName: z.string().min(2),
  dateOfBirth: z.string().optional(),
  gender: z.enum(['Male', 'Female', 'Other', '']).optional(),
  bloodGroup: z.string().optional(),
})

const contactSchema = z.object({
  email: z.string().email(),
  phone: z.string().min(10),
  personalEmail: z.string().email().optional().or(z.literal('')),
  address: z.string().optional(),
})

const employmentSchema = z.object({
  department: z.string().min(1, 'Required'),
  designation: z.string().min(1, 'Required'),
  joiningDate: z.string().min(1, 'Required'),
  employeeType: z.enum(['FULL_TIME', 'PART_TIME', 'CONTRACT', 'INTERN']),
  workLocation: z.string().optional(),
  shiftId: z.string().optional(),
})

const salarySchema = z.object({
  basic: z.coerce.number().min(0),
  hra: z.coerce.number().min(0),
  specialAllowance: z.coerce.number().min(0),
  conveyance: z.coerce.number().min(0),
  medical: z.coerce.number().min(0),
  pfApplicable: z.boolean(),
  esiApplicable: z.boolean(),
  professionalTax: z.boolean(),
})

type AllData = {
  personal: z.infer<typeof personalSchema>
  contact: z.infer<typeof contactSchema>
  employment: z.infer<typeof employmentSchema>
  salary: z.infer<typeof salarySchema>
}

function StepIndicator({ current, total }: { current: number; total: number }) {
  return (
    <div className="flex items-center gap-2 mb-6">
      {STEPS.map((label, i) => (
        <div key={label} className="flex items-center">
          <div className="flex flex-col items-center">
            <div className={cn(
              'w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all',
              i < current ? 'bg-primary text-white' :
              i === current ? 'bg-primary text-white ring-4 ring-primary/20' :
              'bg-gray-100 text-gray-400',
            )}>
              {i < current ? <Check size={14} /> : i + 1}
            </div>
            <p className={cn('text-[10px] mt-1 font-medium', i === current ? 'text-primary' : 'text-gray-400')}>{label}</p>
          </div>
          {i < total - 1 && <div className={cn('h-px w-6 mx-1 mb-4', i < current ? 'bg-primary' : 'bg-gray-200')} />}
        </div>
      ))}
    </div>
  )
}

export function AddEmployeeDrawer({ open, onClose, onSuccess }: { open: boolean; onClose: () => void; onSuccess?: () => void }) {
  const [step, setStep] = useState(0)
  const [data, setData] = useState<Partial<AllData>>({})
  const [submitting, setSubmitting] = useState(false)

  const personalForm = useForm({ resolver: zodResolver(personalSchema), defaultValues: { firstName: '', lastName: '', gender: '', bloodGroup: '' } })
  const contactForm  = useForm({ resolver: zodResolver(contactSchema),  defaultValues: { email: '', phone: '', personalEmail: '', address: '' } })
  const empForm      = useForm({ resolver: zodResolver(employmentSchema), defaultValues: { department: '', designation: '', joiningDate: '', employeeType: 'FULL_TIME', workLocation: 'HQ', shiftId: 's1' } })
  const salaryForm   = useForm({ resolver: zodResolver(salarySchema), defaultValues: { basic: 0, hra: 0, specialAllowance: 0, conveyance: 0, medical: 0, pfApplicable: true, esiApplicable: false, professionalTax: true } })

  const handleClose = () => {
    setStep(0)
    setData({})
    personalForm.reset(); contactForm.reset(); empForm.reset(); salaryForm.reset()
    onClose()
  }

  const handleNext = async () => {
    if (step === 0) {
      const ok = await personalForm.trigger()
      if (!ok) return
      setData((d) => ({ ...d, personal: personalForm.getValues() as any }))
    } else if (step === 1) {
      const ok = await contactForm.trigger()
      if (!ok) return
      setData((d) => ({ ...d, contact: contactForm.getValues() as any }))
    } else if (step === 2) {
      const ok = await empForm.trigger()
      if (!ok) return
      setData((d) => ({ ...d, employment: empForm.getValues() as any }))
    } else if (step === 3) {
      const ok = await salaryForm.trigger()
      if (!ok) return
      setData((d) => ({ ...d, salary: salaryForm.getValues() as any }))
    }
    setStep((s) => s + 1)
  }

  const handleSubmit = async () => {
    setSubmitting(true)
    try {
      await employeeApi.createEmployee({
        firstName: data.personal?.firstName,
        lastName: data.personal?.lastName,
        email: data.contact?.email,
        phone: data.contact?.phone,
        department: data.employment?.department,
        designation: data.employment?.designation,
        joiningDate: data.employment?.joiningDate,
        employeeType: data.employment?.employeeType,
        workLocation: data.employment?.workLocation,
        salary: data.salary as any,
      })
      toast.success('Employee added successfully!')
      onSuccess?.()
      handleClose()
    } catch {
      toast.error('Failed to create employee')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Drawer
      open={open}
      onClose={handleClose}
      title="Add New Employee"
      description="Fill in the details to onboard a new team member"
      footer={
        <div className="flex gap-3">
          {step > 0 && (
            <button className="btn-outline flex-1" onClick={() => setStep((s) => s - 1)}>
              Back
            </button>
          )}
          {step < 4 ? (
            <button className="btn-primary flex-1" onClick={handleNext}>
              Next <ChevronRight size={15} />
            </button>
          ) : (
            <button className="btn-primary flex-1" onClick={handleSubmit} disabled={submitting}>
              {submitting ? <><Loader2 size={15} className="animate-spin" /> Creating...</> : 'Create Employee'}
            </button>
          )}
        </div>
      }
    >
      <StepIndicator current={step} total={STEPS.length} />

      {step === 0 && (
        <div className="space-y-4 animate-fade-in">
          <div className="grid grid-cols-2 gap-3">
            <div><label className="label">First Name *</label><input {...personalForm.register('firstName')} className="input" placeholder="John" /><p className="text-xs text-red-500 mt-1">{personalForm.formState.errors.firstName?.message}</p></div>
            <div><label className="label">Last Name *</label><input {...personalForm.register('lastName')} className="input" placeholder="Doe" /><p className="text-xs text-red-500 mt-1">{personalForm.formState.errors.lastName?.message}</p></div>
          </div>
          <div><label className="label">Date of Birth</label><input type="date" {...personalForm.register('dateOfBirth')} className="input" /></div>
          <div><label className="label">Gender</label><select {...personalForm.register('gender')} className="input"><option value="">Select</option><option>Male</option><option>Female</option><option>Other</option></select></div>
          <div><label className="label">Blood Group</label><select {...personalForm.register('bloodGroup')} className="input"><option value="">Select</option>{['A+','A-','B+','B-','O+','O-','AB+','AB-'].map((b)=><option key={b}>{b}</option>)}</select></div>
        </div>
      )}

      {step === 1 && (
        <div className="space-y-4 animate-fade-in">
          <div><label className="label">Work Email *</label><input type="email" {...contactForm.register('email')} className="input" placeholder="john@company.com" /><p className="text-xs text-red-500 mt-1">{contactForm.formState.errors.email?.message}</p></div>
          <div><label className="label">Phone *</label><input {...contactForm.register('phone')} className="input" placeholder="+91 98765 43210" /><p className="text-xs text-red-500 mt-1">{contactForm.formState.errors.phone?.message}</p></div>
          <div><label className="label">Personal Email</label><input type="email" {...contactForm.register('personalEmail')} className="input" placeholder="john@gmail.com" /></div>
          <div><label className="label">Address</label><textarea {...contactForm.register('address')} className="input resize-none" rows={3} placeholder="Enter full address" /></div>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-4 animate-fade-in">
          <div><label className="label">Department *</label><select {...empForm.register('department')} className="input"><option value="">Select department</option>{['Engineering','Finance','HR','Operations','Sales','Marketing','Product','Design'].map((d)=><option key={d}>{d}</option>)}</select><p className="text-xs text-red-500 mt-1">{empForm.formState.errors.department?.message}</p></div>
          <div><label className="label">Designation *</label><input {...empForm.register('designation')} className="input" placeholder="e.g. Senior Engineer" /><p className="text-xs text-red-500 mt-1">{empForm.formState.errors.designation?.message}</p></div>
          <div><label className="label">Joining Date *</label><input type="date" {...empForm.register('joiningDate')} className="input" /><p className="text-xs text-red-500 mt-1">{empForm.formState.errors.joiningDate?.message}</p></div>
          <div><label className="label">Employment Type</label><select {...empForm.register('employeeType')} className="input"><option value="FULL_TIME">Full Time</option><option value="PART_TIME">Part Time</option><option value="CONTRACT">Contract</option><option value="INTERN">Intern</option></select></div>
          <div><label className="label">Work Location</label><input {...empForm.register('workLocation')} className="input" placeholder="HQ - Floor 3" /></div>
          <div><label className="label">Shift</label><select {...empForm.register('shiftId')} className="input"><option value="s1">General Shift (09:30 - 18:30)</option><option value="s2">Morning Shift (07:00 - 15:00)</option><option value="s3">Evening Shift (14:00 - 22:00)</option><option value="s4">Night Shift (22:00 - 06:00)</option></select></div>
        </div>
      )}

      {step === 3 && (
        <div className="space-y-4 animate-fade-in">
          <p className="text-xs text-gray-500 mb-2">All amounts in ₹/month (CTC)</p>
          {[['basic','Basic Salary'], ['hra','HRA'], ['specialAllowance','Special Allowance'], ['conveyance','Conveyance'], ['medical','Medical Allowance']].map(([field, label]) => (
            <div key={field}><label className="label">{label}</label><input type="number" {...salaryForm.register(field as any)} className="input" placeholder="0" /></div>
          ))}
          <div className="space-y-2 pt-2">
            {[['pfApplicable','PF Applicable'], ['esiApplicable','ESI Applicable'], ['professionalTax','Professional Tax']].map(([field, label]) => (
              <label key={field} className="flex items-center gap-3 cursor-pointer">
                <input type="checkbox" {...salaryForm.register(field as any)} className="w-4 h-4 rounded accent-primary" />
                <span className="text-sm text-gray-700">{label}</span>
              </label>
            ))}
          </div>
        </div>
      )}

      {step === 4 && (
        <div className="space-y-4 animate-fade-in">
          <div className="bg-primary-50 rounded-2xl p-4">
            <h4 className="font-semibold text-gray-900 mb-3">Personal Information</h4>
            <dl className="space-y-1.5">
              <div className="flex justify-between text-sm"><dt className="text-gray-500">Name</dt><dd className="font-medium">{data.personal?.firstName} {data.personal?.lastName}</dd></div>
              <div className="flex justify-between text-sm"><dt className="text-gray-500">Gender</dt><dd className="font-medium">{data.personal?.gender || '—'}</dd></div>
            </dl>
          </div>
          <div className="bg-gray-50 rounded-2xl p-4">
            <h4 className="font-semibold text-gray-900 mb-3">Contact</h4>
            <dl className="space-y-1.5">
              <div className="flex justify-between text-sm"><dt className="text-gray-500">Email</dt><dd className="font-medium">{data.contact?.email}</dd></div>
              <div className="flex justify-between text-sm"><dt className="text-gray-500">Phone</dt><dd className="font-medium">{data.contact?.phone}</dd></div>
            </dl>
          </div>
          <div className="bg-gray-50 rounded-2xl p-4">
            <h4 className="font-semibold text-gray-900 mb-3">Employment</h4>
            <dl className="space-y-1.5">
              <div className="flex justify-between text-sm"><dt className="text-gray-500">Department</dt><dd className="font-medium">{data.employment?.department}</dd></div>
              <div className="flex justify-between text-sm"><dt className="text-gray-500">Designation</dt><dd className="font-medium">{data.employment?.designation}</dd></div>
              <div className="flex justify-between text-sm"><dt className="text-gray-500">Type</dt><dd className="font-medium">{data.employment?.employeeType?.replace('_',' ')}</dd></div>
              <div className="flex justify-between text-sm"><dt className="text-gray-500">Joining Date</dt><dd className="font-medium">{data.employment?.joiningDate}</dd></div>
            </dl>
          </div>
          <div className="bg-gray-50 rounded-2xl p-4">
            <h4 className="font-semibold text-gray-900 mb-3">Salary (₹/month)</h4>
            <dl className="space-y-1.5">
              <div className="flex justify-between text-sm"><dt className="text-gray-500">Basic</dt><dd className="font-medium">₹{data.salary?.basic?.toLocaleString()}</dd></div>
              <div className="flex justify-between text-sm"><dt className="text-gray-500">HRA</dt><dd className="font-medium">₹{data.salary?.hra?.toLocaleString()}</dd></div>
              <div className="flex justify-between text-sm font-semibold pt-1 border-t border-gray-200">
                <dt>Gross Total</dt>
                <dd>₹{((data.salary?.basic ?? 0) + (data.salary?.hra ?? 0) + (data.salary?.specialAllowance ?? 0) + (data.salary?.conveyance ?? 0) + (data.salary?.medical ?? 0)).toLocaleString()}</dd>
              </div>
            </dl>
          </div>
        </div>
      )}
    </Drawer>
  )
}
