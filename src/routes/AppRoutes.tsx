import { Routes, Route, Navigate } from 'react-router-dom'
import ProtectedRoute from './ProtectedRoute'

// Layouts
import AuthLayout from '../layouts/AuthLayout'
import DashboardLayout from '../layouts/DashboardLayout'

// Guest Page
import LandingPage from '../pages/landing/LandingPage'

// Auth Pages
import LoginPage from '../pages/auth/LoginPage'
import RegisterPage from '../pages/auth/RegisterPage'
import ForgotPasswordPage from '../pages/auth/ForgotPasswordPage'
import ResetPasswordPage from '../pages/auth/ResetPasswordPage'

// Dashboards (Role Roots)
import StudentDashboard from '../pages/student/StudentDashboard'
import WardenDashboard from '../pages/warden/WardenDashboard'
import AdminDashboard from '../pages/admin/AdminDashboard'

// Student Subpages
import {
  StudentProfile,
  RoomDetails,
  LeaveApplication,
  LeaveHistory,
  ComplaintRaise,
  ComplaintHistory,
  VisitorRequest,
  VisitorHistory,
  Attendance,
  MessMenu,
  FeeDetails,
  PaymentHistory,
  Notifications as StudentNotifications,
  Settings as StudentSettings,
  Chat as StudentChat
} from '../pages/student/StudentSubPages'

// Warden Subpages
import {
  ManageStudents,
  RoomAllocation,
  LeaveApproval,
  ComplaintManagement,
  VisitorApproval,
  WardenAttendance,
  MessManagement,
  WardenAnalytics,
  NoticeManagement,
  WardenSettings
} from '../pages/warden/WardenSubPages'

// Admin Subpages
import {
  ManageHostels,
  ManageRooms,
  ManageStudentsAdmin,
  ManageWardens,
  FeeManagement,
  Reports,
  AdminAnalytics,
  UserManagement,
  RoleManagement,
  SystemSettings
} from '../pages/admin/AdminSubPages'

export default function AppRoutes() {
  return (
    <Routes>
      {/* Public Guest Routes */}
      <Route path="/" element={<LandingPage />} />
      
      {/* Auth Routes wrapped in AuthLayout */}
      <Route path="/auth" element={<AuthLayout />}>
        <Route index element={<Navigate to="/auth/login" replace />} />
        <Route path="login" element={<LoginPage />} />
        <Route path="register" element={<RegisterPage />} />
        <Route path="forgot-password" element={<ForgotPasswordPage />} />
        <Route path="reset-password" element={<ResetPasswordPage />} />
      </Route>

      {/* STUDENT ROUTING GROUP (Role Protected & DashboardLayout wrapped) */}
      <Route element={<ProtectedRoute allowedRoles={['student']} />}>
        <Route path="/student" element={<DashboardLayout />}>
          <Route index element={<StudentDashboard />} />
          <Route path="profile" element={<StudentProfile />} />
          <Route path="room" element={<RoomDetails />} />
          <Route path="leave/apply" element={<LeaveApplication />} />
          <Route path="leave/history" element={<LeaveHistory />} />
          <Route path="complaint/raise" element={<ComplaintRaise />} />
          <Route path="complaint/history" element={<ComplaintHistory />} />
          <Route path="visitor/request" element={<VisitorRequest />} />
          <Route path="visitor/history" element={<VisitorHistory />} />
          <Route path="attendance" element={<Attendance />} />
          <Route path="menu" element={<MessMenu />} />
          <Route path="fees" element={<FeeDetails />} />
          <Route path="payments" element={<PaymentHistory />} />
          <Route path="notifications" element={<StudentNotifications />} />
          <Route path="chat" element={<StudentChat />} />
          <Route path="settings" element={<StudentSettings />} />
        </Route>
      </Route>

      {/* WARDEN ROUTING GROUP (Role Protected & DashboardLayout wrapped) */}
      <Route element={<ProtectedRoute allowedRoles={['warden']} />}>
        <Route path="/warden" element={<DashboardLayout />}>
          <Route index element={<WardenDashboard />} />
          <Route path="students" element={<ManageStudents />} />
          <Route path="rooms" element={<RoomAllocation />} />
          <Route path="leaves" element={<LeaveApproval />} />
          <Route path="complaints" element={<ComplaintManagement />} />
          <Route path="visitors" element={<VisitorApproval />} />
          <Route path="attendance" element={<WardenAttendance />} />
          <Route path="mess" element={<MessManagement />} />
          <Route path="analytics" element={<WardenAnalytics />} />
          <Route path="notices" element={<NoticeManagement />} />
          <Route path="settings" element={<WardenSettings />} />
        </Route>
      </Route>

      {/* ADMIN ROUTING GROUP (Role Protected & DashboardLayout wrapped) */}
      <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
        <Route path="/admin" element={<DashboardLayout />}>
          <Route index element={<AdminDashboard />} />
          <Route path="hostels" element={<ManageHostels />} />
          <Route path="rooms" element={<ManageRooms />} />
          <Route path="students" element={<ManageStudentsAdmin />} />
          <Route path="wardens" element={<ManageWardens />} />
          <Route path="fees" element={<FeeManagement />} />
          <Route path="reports" element={<Reports />} />
          <Route path="analytics" element={<AdminAnalytics />} />
          <Route path="users" element={<UserManagement />} />
          <Route path="roles" element={<RoleManagement />} />
          <Route path="settings" element={<SystemSettings />} />
        </Route>
      </Route>

      {/* Fallback Catch-all Route */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
