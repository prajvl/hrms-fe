import { useState, useCallback } from 'react'
import { Search, Filter, Plus, Download, ChevronRight, X, Users } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Avatar } from '@/shared/components/Avatar'
import { EmployeeStatusBadge, DeptBadge } from '@/shared/components/Badge'
import { PageHeader } from '@/shared/components/PageHeader'
import { TableSkeleton } from '@/shared/components/SkeletonLoader'
import { EmptyState } from '@/shared/components/EmptyState'
import { AddEmployeeDrawer } from '../components/AddEmployeeDrawer'
import { employeeApi } from '@/services/employee-api'
import { useDebounce } from '@/hooks/useDebounce'
import { cn } from '@/shared/lib/utils'

const DEPTS = ['all', 'Engineering', 'Finance', 'HR', 'Operations', 'Sales', 'Marketing', 'Product', 'Design']
const STATUSES = ['ALL', 'ACTIVE', 'ON_LEAVE', 'INACTIVE', 'TERMINATED']
const EMP_TYPES = ['all', 'FULL_TIME', 'PART_TIME', 'CONTRACT', 'INTERN']

export function EmployeeDirectoryPage() {
  const [search, setSearch] = useState('')
  const [department, setDepartment] = useState('all')
  const [status, setStatus] = useState('ALL')
  const [empType, setEmpType] = useState('all')
  const [page, setPage] = useState(1)
  const [showFilters, setShowFilters] = useState(false)
  const [showAddDrawer, setShowAddDrawer] = useState(false)

  const debouncedSearch = useDebounce(search, 300)

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['employees', debouncedSearch, department, status, empType, page],
    queryFn: () =>
      employeeApi.getEmployees({
        search: debouncedSearch || undefined,
        department: department !== 'all' ? department : undefined,
        status: status !== 'ALL' ? status : undefined,
        employeeType: empType !== 'all' ? empType : undefined,
        page,
        limit: 10,
      }),
  })

  const activeFilters = [
    department !== 'all' ? department : null,
    status !== 'ALL' ? status : null,
    empType !== 'all' ? empType : null,
  ].filter(Boolean)

  const clearFilter = (key: string) => {
    if (DEPTS.includes(key)) setDepartment('all')
    else if (STATUSES.includes(key)) setStatus('ALL')
    else if (EMP_TYPES.includes(key)) setEmpType('all')
  }

  return (
    <div className="animate-fade-in">
      <PageHeader
        title="Employees"
        subtitle={`${data?.pagination.totalRecords ?? 0} total employees`}
        breadcrumbs={[{ label: 'Employees' }]}
        actions={
          <button onClick={() => setShowAddDrawer(true)} className="btn-primary">
            <Plus size={16} /> Add Employee
          </button>
        }
      />

      {/* Toolbar */}
      <div className="card mb-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1) }}
              placeholder="Search ID, name, or department..."
              className="input pl-9"
            />
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowFilters((p) => !p)}
              className={cn('btn-outline flex items-center gap-2', showFilters && 'bg-primary-50 border-primary text-primary')}
            >
              <Filter size={15} />
              Filters
              {activeFilters.length > 0 && (
                <span className="w-5 h-5 bg-primary text-white text-[10px] rounded-full flex items-center justify-center">
                  {activeFilters.length}
                </span>
              )}
            </button>
            <button className="btn-outline flex items-center gap-2">
              <Download size={15} /> Export
            </button>
          </div>
        </div>

        {/* Dept quick filter chips */}
        <div className="flex items-center gap-2 mt-3 overflow-x-auto pb-1">
          {DEPTS.slice(0, 6).map((d) => (
            <button
              key={d}
              onClick={() => { setDepartment(d); setPage(1) }}
              className={cn(
                'px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all',
                department === d
                  ? 'bg-primary text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200',
              )}
            >
              {d === 'all' ? `All ${data?.pagination.totalRecords ?? ''}` : d}
            </button>
          ))}
        </div>

        {/* Active filter tags */}
        {activeFilters.length > 0 && (
          <div className="flex items-center gap-2 mt-2">
            <span className="text-xs text-gray-500">Active filters:</span>
            {activeFilters.map((f) => (
              <span key={f} className="flex items-center gap-1 px-2.5 py-1 bg-primary-50 text-primary rounded-full text-xs font-semibold">
                {f}
                <button onClick={() => clearFilter(f!)}><X size={11} /></button>
              </span>
            ))}
            <button onClick={() => { setDepartment('all'); setStatus('ALL'); setEmpType('all') }} className="text-xs text-red-500 hover:underline">
              Clear all
            </button>
          </div>
        )}

        {/* Expanded Filters */}
        {showFilters && (
          <div className="mt-4 pt-4 border-t border-gray-100 grid sm:grid-cols-3 gap-4 animate-slide-in">
            <div>
              <label className="label">Department</label>
              <select value={department} onChange={(e) => { setDepartment(e.target.value); setPage(1) }} className="input">
                {DEPTS.map((d) => <option key={d} value={d}>{d === 'all' ? 'All Departments' : d}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Status</label>
              <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1) }} className="input">
                {STATUSES.map((s) => <option key={s} value={s}>{s === 'ALL' ? 'All Statuses' : s.replace('_', ' ')}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Employment Type</label>
              <select value={empType} onChange={(e) => { setEmpType(e.target.value); setPage(1) }} className="input">
                {EMP_TYPES.map((t) => <option key={t} value={t}>{t === 'all' ? 'All Types' : t.replace('_', ' ')}</option>)}
              </select>
            </div>
          </div>
        )}
      </div>

      {/* Table */}
      <div className="card overflow-hidden p-0">
        {isLoading ? (
          <div className="p-6"><TableSkeleton rows={8} cols={6} /></div>
        ) : !data?.data.length ? (
          <EmptyState icon={Users} title="No employees found" description="Try adjusting your search or filter criteria." />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-100 bg-gray-50/60">
                    {['Employee', 'Department', 'Designation', 'Location', 'Type', 'Status', ''].map((h) => (
                      <th key={h} className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wide px-5 py-3.5">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {data.data.map((emp) => (
                    <tr key={emp.id} className="border-b border-gray-50 hover:bg-gray-50/60 transition-colors group">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <Avatar name={emp.fullName} size="md" />
                          <div>
                            <p className="text-sm font-semibold text-gray-900">{emp.fullName}</p>
                            <p className="text-xs text-gray-400">ID: {emp.employeeCode.replace('EMP', '')}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4"><DeptBadge dept={emp.department} /></td>
                      <td className="px-5 py-4 text-sm text-gray-600">{emp.designation}</td>
                      <td className="px-5 py-4 text-sm text-gray-500">{emp.workLocation}</td>
                      <td className="px-5 py-4">
                        <span className="text-xs font-medium text-gray-500 bg-gray-100 px-2.5 py-1 rounded-full">
                          {emp.employeeType.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="px-5 py-4"><EmployeeStatusBadge status={emp.status} /></td>
                      <td className="px-5 py-4">
                        <Link
                          to={`/employees/${emp.id}`}
                          className="flex items-center gap-1 text-xs text-primary font-semibold opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          View <ChevronRight size={13} />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {data.pagination.totalPages > 1 && (
              <div className="flex items-center justify-between px-5 py-4 border-t border-gray-100">
                <p className="text-xs text-gray-500">
                  Showing {(page - 1) * 10 + 1}–{Math.min(page * 10, data.pagination.totalRecords)} of {data.pagination.totalRecords}
                </p>
                <div className="flex items-center gap-1">
                  <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1} className="btn-ghost py-1.5 px-3 text-xs disabled:opacity-40">
                    Previous
                  </button>
                  {Array.from({ length: Math.min(5, data.pagination.totalPages) }, (_, i) => i + 1).map((p) => (
                    <button
                      key={p}
                      onClick={() => setPage(p)}
                      className={cn('w-8 h-8 rounded-lg text-xs font-semibold transition-all', page === p ? 'bg-primary text-white' : 'text-gray-600 hover:bg-gray-100')}
                    >
                      {p}
                    </button>
                  ))}
                  <button onClick={() => setPage((p) => Math.min(data.pagination.totalPages, p + 1))} disabled={!data.pagination.hasMore} className="btn-ghost py-1.5 px-3 text-xs disabled:opacity-40">
                    Next
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      <AddEmployeeDrawer open={showAddDrawer} onClose={() => setShowAddDrawer(false)} onSuccess={refetch} />
    </div>
  )
}
