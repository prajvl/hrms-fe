import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AppShell } from '@/layouts/AppShell'
import { LoginPage } from '@/modules/auth/views/LoginPage'
import { DashboardPage } from '@/modules/dashboard/views/DashboardPage'
import { EmployeeDirectoryPage } from '@/modules/employee/views/EmployeeDirectoryPage'
import { EmployeeProfilePage } from '@/modules/employee/views/EmployeeProfilePage'
import { AttendanceDashboardPage } from '@/modules/attendance/views/AttendanceDashboardPage'
import { DailyAttendancePage } from '@/modules/attendance/views/DailyAttendancePage'
import { RegularizationPage } from '@/modules/attendance/views/RegularizationPage'
import { ShiftsPage } from '@/modules/attendance/views/ShiftsPage'
import { PoliciesPage } from '@/modules/attendance/views/PoliciesPage'
import { PayrollPage } from '@/modules/payroll/views/PayrollPage'
import { LeavePage } from '@/modules/leave/views/LeavePage'
import { RecruitmentPage } from '@/modules/recruitment/views/RecruitmentPage'
import { PerformancePage } from '@/modules/performance/views/PerformancePage'
import { DocumentsPage } from '@/modules/documents/views/DocumentsPage'
import { ReportsPage } from '@/modules/reports/views/ReportsPage'
import { AnnouncementsPage } from '@/modules/announcements/views/AnnouncementsPage'
import { SettingsPage } from '@/modules/settings/views/SettingsPage'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public */}
        <Route path="/auth/login" element={<LoginPage />} />

        {/* Protected – wrapped in AppShell */}
        <Route element={<AppShell />}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<DashboardPage />} />

          {/* Employees */}
          <Route path="/employees" element={<EmployeeDirectoryPage />} />
          <Route path="/employees/:id" element={<EmployeeProfilePage />} />

          {/* Attendance */}
          <Route path="/attendance" element={<AttendanceDashboardPage />} />
          <Route path="/attendance/daily" element={<DailyAttendancePage />} />
          <Route path="/attendance/regularization" element={<RegularizationPage />} />
          <Route path="/attendance/shifts" element={<ShiftsPage />} />
          <Route path="/attendance/policies" element={<PoliciesPage />} />

          {/* Payroll */}
          <Route path="/payroll" element={<PayrollPage />} />

          {/* Coming Soon modules */}
          <Route path="/leave" element={<LeavePage />} />
          <Route path="/recruitment" element={<RecruitmentPage />} />
          <Route path="/performance" element={<PerformancePage />} />
          <Route path="/documents" element={<DocumentsPage />} />
          <Route path="/reports" element={<ReportsPage />} />
          <Route path="/announcements" element={<AnnouncementsPage />} />
          <Route path="/settings" element={<SettingsPage />} />

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
