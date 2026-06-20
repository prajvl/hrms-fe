import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { format } from 'date-fns'
import { ClipboardCheck } from 'lucide-react'
import { PageHeader } from '@/shared/components/PageHeader'
import { Avatar } from '@/shared/components/Avatar'
import { RegularizationStatusBadge } from '@/shared/components/Badge'
import { TableSkeleton } from '@/shared/components/SkeletonLoader'
import { EmptyState } from '@/shared/components/EmptyState'
import { ConfirmDialog } from '@/shared/components/Modal'
import { attendanceApi } from '@/services/attendance-api'
import { cn } from '@/shared/lib/utils'
import { toast } from 'sonner'
import type { RegularizationRequest } from '@/types'

const TABS = ['all', 'PENDING', 'APPROVED', 'REJECTED'] as const

export function RegularizationPage() {
  const qc = useQueryClient()
  const [activeTab, setActiveTab] = useState<'all' | 'PENDING' | 'APPROVED' | 'REJECTED'>('all')
  const [confirmApprove, setConfirmApprove] = useState<string | null>(null)
  const [rejectId, setRejectId] = useState<string | null>(null)
  const [rejectReason, setRejectReason] = useState('')

  const { data, isLoading } = useQuery({
    queryKey: ['regularizations', activeTab],
    queryFn: () => attendanceApi.getRegularizations(activeTab === 'all' ? undefined : activeTab),
  })

  const approveMut = useMutation({
    mutationFn: (id: string) => attendanceApi.approveRegularization(id),
    onSuccess: () => { toast.success('Request approved'); qc.invalidateQueries({ queryKey: ['regularizations'] }) },
    onError: () => toast.error('Failed to approve'),
  })

  const rejectMut = useMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string }) => attendanceApi.rejectRegularization(id, reason),
    onSuccess: () => { toast.success('Request rejected'); qc.invalidateQueries({ queryKey: ['regularizations'] }); setRejectId(null); setRejectReason('') },
    onError: () => toast.error('Failed to reject'),
  })

  const records = data?.data ?? []
  const pendingCount = records.filter((r) => r.status === 'PENDING').length

  return (
    <div className="animate-fade-in">
      <PageHeader
        title="Regularization Requests"
        subtitle="Review and manage attendance correction requests"
        breadcrumbs={[{ label: 'Attendance', href: '/attendance' }, { label: 'Regularization' }]}
      />

      {/* Tabs */}
      <div className="flex items-center gap-1 bg-gray-100 p-1 rounded-xl w-fit mb-5">
        {TABS.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={cn(
              'px-4 py-2 rounded-lg text-sm font-semibold transition-all capitalize',
              activeTab === tab ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700',
            )}
          >
            {tab === 'all' ? 'All Requests' : tab.charAt(0) + tab.slice(1).toLowerCase()}
            {tab === 'PENDING' && pendingCount > 0 && (
              <span className="ml-1.5 bg-amber-500 text-white text-[10px] px-1.5 py-0.5 rounded-full">{pendingCount}</span>
            )}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="card"><TableSkeleton rows={5} cols={6} /></div>
      ) : records.length === 0 ? (
        <EmptyState icon={ClipboardCheck} title="No requests found" description="No regularization requests match this filter." />
      ) : (
        <div className="space-y-3">
          {records.map((req) => <RegCard key={req.id} req={req} onApprove={() => setConfirmApprove(req.id)} onReject={() => setRejectId(req.id)} isLoading={approveMut.isPending} />)}
        </div>
      )}

      <ConfirmDialog
        open={!!confirmApprove}
        onConfirm={() => { if (confirmApprove) approveMut.mutate(confirmApprove); setConfirmApprove(null) }}
        onCancel={() => setConfirmApprove(null)}
        title="Approve Regularization"
        description="Confirm that you want to approve this attendance regularization request."
        confirmLabel="Approve"
        variant="primary"
        isLoading={approveMut.isPending}
      />

      {rejectId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setRejectId(null)} />
          <div className="relative bg-white rounded-2xl p-6 w-full max-w-sm animate-fade-in">
            <h3 className="font-bold text-gray-900 mb-2">Reject Request</h3>
            <p className="text-sm text-gray-500 mb-4">Provide a reason so the employee understands why it was rejected.</p>
            <textarea
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              className="input resize-none mb-4"
              rows={3}
              placeholder="Enter rejection reason..."
            />
            <div className="flex gap-3">
              <button className="btn-outline flex-1" onClick={() => setRejectId(null)}>Cancel</button>
              <button
                className="btn-danger flex-1"
                onClick={() => rejectMut.mutate({ id: rejectId, reason: rejectReason })}
                disabled={!rejectReason.trim() || rejectMut.isPending}
              >
                {rejectMut.isPending ? 'Rejecting...' : 'Reject'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function RegCard({ req, onApprove, onReject, isLoading }: { req: RegularizationRequest; onApprove: () => void; onReject: () => void; isLoading: boolean }) {
  return (
    <div className="card">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-4 min-w-0">
          <Avatar name={req.employeeName} size="lg" />
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <p className="font-bold text-gray-900">{req.employeeName}</p>
              <span className="text-xs text-gray-400">{req.employeeCode}</span>
            </div>
            <p className="text-sm text-gray-500 mt-0.5">
              {format(new Date(req.date), 'EEEE, MMMM d, yyyy')} •{' '}
              <span className="font-medium text-gray-700">{req.requestType}</span>
            </p>
            {(req.requestedCheckIn || req.requestedCheckOut) && (
              <div className="flex items-center gap-3 mt-1.5">
                {req.requestedCheckIn && (
                  <span className="text-xs bg-green-50 text-green-700 px-2 py-0.5 rounded-full font-medium">
                    Check-in: {req.requestedCheckIn}
                  </span>
                )}
                {req.requestedCheckOut && (
                  <span className="text-xs bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full font-medium">
                    Check-out: {req.requestedCheckOut}
                  </span>
                )}
              </div>
            )}
            {req.reason && (
              <p className="text-sm text-gray-500 italic mt-2 bg-gray-50 rounded-xl px-3 py-2">"{req.reason}"</p>
            )}
            {req.rejectionReason && (
              <p className="text-xs text-red-500 mt-2 bg-red-50 rounded-xl px-3 py-2">
                <span className="font-semibold">Rejected:</span> {req.rejectionReason}
              </p>
            )}
            {req.approvedBy && (
              <p className="text-xs text-green-600 mt-1 font-medium">Approved by {req.approvedBy}</p>
            )}
            <p className="text-xs text-gray-400 mt-2">Submitted {format(new Date(req.submittedAt), 'MMM d, yyyy h:mm a')}</p>
          </div>
        </div>

        <div className="flex flex-col items-end gap-3 flex-shrink-0">
          <RegularizationStatusBadge status={req.status} />
          {req.status === 'PENDING' && (
            <div className="flex gap-2">
              <button className="btn-outline text-sm py-1.5 px-3" onClick={onReject}>Reject</button>
              <button className="btn-primary text-sm py-1.5 px-3" onClick={onApprove} disabled={isLoading}>Approve</button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
