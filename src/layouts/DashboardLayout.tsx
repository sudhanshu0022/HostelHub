import { useState } from 'react'
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'
import { 
  HiSun, HiMoon, HiMenuAlt2, HiX, HiBell, 
  HiChevronDown, HiOutlineLogout, HiUser, HiCog
} from 'react-icons/hi'
import {
  // Common icons
  MdDashboard, MdRoom, MdCardTravel, MdReportProblem,
  MdPeople, MdCalendarToday, MdOutlineMenuBook,
  MdPayment, MdChat, MdNotifications, MdSettings,
  MdSecurity, MdAssessment, MdOutlineCampaign,
  MdHomeWork, MdPersonOutline
} from 'react-icons/md'

interface SidebarItem {
  name: string
  path: string
  icon: React.ComponentType<{ className?: string }>
}

export default function DashboardLayout() {
  const { user, logout } = useAuth()
  const { theme, toggleTheme } = useTheme()
  const location = useLocation()
  const navigate = useNavigate()
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)
  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false)
  const [isNotificationOpen, setIsNotificationOpen] = useState(false)

  // Redirect if no user (should be handled by ProtectedRoute, but double safety)
  if (!user) return null

  // Define sidebar menus based on user role
  const getSidebarItems = (): SidebarItem[] => {
    switch (user.role) {
      case 'student':
        return [
          { name: 'Dashboard', path: '/student', icon: MdDashboard },
          { name: 'Room Details', path: '/student/room', icon: MdRoom },
          { name: 'Apply Leave', path: '/student/leave/apply', icon: MdCardTravel },
          { name: 'Leave History', path: '/student/leave/history', icon: MdCalendarToday },
          { name: 'Raise Complaint', path: '/student/complaint/raise', icon: MdReportProblem },
          { name: 'Complaint History', path: '/student/complaint/history', icon: MdAssessment },
          { name: 'Visitor Pass', path: '/student/visitor/request', icon: MdSecurity },
          { name: 'Visitor History', path: '/student/visitor/history', icon: MdCalendarToday },
          { name: 'Attendance', path: '/student/attendance', icon: MdCalendarToday },
          { name: 'Mess Menu', path: '/student/menu', icon: MdOutlineMenuBook },
          { name: 'Fee Details', path: '/student/fees', icon: MdPayment },
          { name: 'Payment History', path: '/student/payments', icon: MdPayment },
          { name: 'Support Chat', path: '/student/chat', icon: MdChat },
          { name: 'Settings', path: '/student/settings', icon: MdSettings },
        ]
      case 'warden':
        return [
          { name: 'Dashboard', path: '/warden', icon: MdDashboard },
          { name: 'Manage Students', path: '/warden/students', icon: MdPeople },
          { name: 'Room Allocation', path: '/warden/rooms', icon: MdRoom },
          { name: 'Leave Approvals', path: '/warden/leaves', icon: MdCardTravel },
          { name: 'Complaints Panel', path: '/warden/complaints', icon: MdReportProblem },
          { name: 'Visitor Approvals', path: '/warden/visitors', icon: MdSecurity },
          { name: 'Attendance Logs', path: '/warden/attendance', icon: MdCalendarToday },
          { name: 'Mess Management', path: '/warden/mess', icon: MdOutlineMenuBook },
          { name: 'Analytics', path: '/warden/analytics', icon: MdAssessment },
          { name: 'Notice Board', path: '/warden/notices', icon: MdOutlineCampaign },
          { name: 'Settings', path: '/warden/settings', icon: MdSettings },
        ]
      case 'admin':
        return [
          { name: 'Dashboard', path: '/admin', icon: MdDashboard },
          { name: 'Manage Hostels', path: '/admin/hostels', icon: MdHomeWork },
          { name: 'Manage Rooms', path: '/admin/rooms', icon: MdRoom },
          { name: 'Student Directory', path: '/admin/students', icon: MdPeople },
          { name: 'Manage Wardens', path: '/admin/wardens', icon: MdPersonOutline },
          { name: 'Fee Management', path: '/admin/fees', icon: MdPayment },
          { name: 'Reports', path: '/admin/reports', icon: MdAssessment },
          { name: 'Analytics', path: '/admin/analytics', icon: MdAssessment },
          { name: 'User Management', path: '/admin/users', icon: MdPeople },
          { name: 'Role Management', path: '/admin/roles', icon: MdSecurity },
          { name: 'System Settings', path: '/admin/settings', icon: MdSettings },
        ]
      default:
        return []
    }
  }

  const sidebarItems = getSidebarItems()

  // Generate page breadcrumbs based on pathname
  const getBreadcrumbs = () => {
    const paths = location.pathname.split('/').filter(Boolean)
    return paths.map((path, index) => {
      const url = `/${paths.slice(0, index + 1).join('/')}`
      const isLast = index === paths.length - 1
      const label = path.charAt(0).toUpperCase() + path.slice(1).replace('-', ' ')
      return (
        <span key={url} className="flex items-center text-sm">
          {index > 0 && <span className="mx-2 text-gray-400 dark:text-gray-600">/</span>}
          {isLast ? (
            <span className="font-semibold text-gray-800 dark:text-gray-200">{label}</span>
          ) : (
            <Link to={url} className="text-gray-500 hover:text-primary-600 dark:text-gray-400 dark:hover:text-primary-400 transition-colors">
              {label}
            </Link>
          )}
        </span>
      )
    })
  }

  const handleLogout = () => {
    logout()
    navigate('/auth/login')
  }

  // Mock notifications
  const notifications = [
    { id: 1, title: 'Leave Application Approved', body: 'Your leave application for upcoming weekend is approved.', time: '2 hrs ago' },
    { id: 2, title: 'Warden Notice: Mess Timings Update', body: 'Dinner timings will be 7:30 PM - 9:30 PM from tomorrow.', time: '5 hrs ago' },
    { id: 3, title: 'Fee Payment Successful', body: 'Receipt #HUB-2298 has been generated successfully.', time: '1 day ago' },
  ]

  return (
    <div className="flex h-screen bg-gray-50 dark:bg-gray-950 overflow-hidden font-sans transition-colors duration-200">
      
      {/* 1. DESKTOP SIDEBAR - FIXED */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 glass-sidebar h-full flex-shrink-0 z-20">
        {/* Sidebar Header */}
        <div className="flex items-center gap-3 px-6 py-5 border-b border-gray-200/50 dark:border-gray-800/50">
          <span className="text-2xl">🏨</span>
          <div>
            <h2 className="font-extrabold text-gray-900 dark:text-white leading-none tracking-tight">HostelHub</h2>
            <span className="text-xs font-semibold text-primary-600 dark:text-primary-400 capitalize">{user.role} Portal</span>
          </div>
        </div>

        {/* Sidebar Navigation */}
        <nav className="flex-1 px-4 py-4 space-y-1 overflow-y-auto">
          {sidebarItems.map((item) => {
            const isActive = location.pathname === item.path
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all group ${
                  isActive 
                    ? 'bg-primary-50 dark:bg-primary-950/40 text-primary-600 dark:text-primary-400' 
                    : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-900/60 hover:text-gray-950 dark:hover:text-gray-100'
                }`}
              >
                <item.icon className={`w-5 h-5 transition-transform group-hover:scale-105 ${isActive ? 'text-primary-600 dark:text-primary-400' : 'text-gray-400 group-hover:text-gray-500'}`} />
                <span>{item.name}</span>
              </Link>
            )
          })}
        </nav>

        {/* Sidebar Footer */}
        <div className="p-4 border-t border-gray-200/50 dark:border-gray-800/50">
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-sm font-medium text-red-600 hover:bg-red-50 dark:hover:bg-red-950/20 transition-all group"
          >
            <HiOutlineLogout className="w-5 h-5 transition-transform group-hover:translate-x-0.5 text-red-500" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* 2. MOBILE DRAWER OVERLAY & SIDEBAR */}
      {isSidebarOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex">
          {/* Backdrop */}
          <div 
            className="fixed inset-0 bg-gray-950/40 backdrop-blur-sm"
            onClick={() => setIsSidebarOpen(false)}
          ></div>

          {/* Drawer Content */}
          <aside className="relative flex flex-col w-72 max-w-xs bg-white dark:bg-gray-900 h-full shadow-2xl z-50 border-r border-gray-100 dark:border-gray-800 animate-slide-in">
            <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100 dark:border-gray-800">
              <div className="flex items-center gap-2">
                <span className="text-2xl">🏨</span>
                <div>
                  <h2 className="font-extrabold text-gray-900 dark:text-white leading-none tracking-tight">HostelHub</h2>
                  <span className="text-[10px] font-bold text-primary-500 dark:text-primary-400 uppercase tracking-wider">{user.role}</span>
                </div>
              </div>
              <button 
                onClick={() => setIsSidebarOpen(false)} 
                className="p-1 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500"
              >
                <HiX className="w-5 h-5" />
              </button>
            </div>

            <nav className="flex-1 px-4 py-4 space-y-1 overflow-y-auto">
              {sidebarItems.map((item) => {
                const isActive = location.pathname === item.path
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={() => setIsSidebarOpen(false)}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                      isActive 
                        ? 'bg-primary-50 dark:bg-primary-950/40 text-primary-600 dark:text-primary-400' 
                        : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-850 hover:text-gray-950'
                    }`}
                  >
                    <item.icon className={`w-5 h-5 ${isActive ? 'text-primary-600' : 'text-gray-400'}`} />
                    <span>{item.name}</span>
                  </Link>
                )
              })}
            </nav>

            <div className="p-4 border-t border-gray-100 dark:border-gray-800">
              <button
                onClick={handleLogout}
                className="flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-sm font-medium text-red-600 hover:bg-red-50 dark:hover:bg-red-950/20 transition-all"
              >
                <HiOutlineLogout className="w-5 h-5 text-red-500" />
                <span>Sign Out</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* 3. MAIN CONTENT WORKSPACE */}
      <div className="flex-1 flex flex-col h-full overflow-hidden">
        
        {/* Top Navbar */}
        <header className="h-16 glass-nav flex items-center justify-between px-4 sm:px-6 z-10 flex-shrink-0">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsSidebarOpen(true)}
              className="lg:hidden p-2 rounded-xl text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-850 transition-colors"
            >
              <HiMenuAlt2 className="w-5 h-5" />
            </button>
            <div className="hidden sm:flex items-center gap-2">
              {getBreadcrumbs()}
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-xl text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-850 transition-colors"
              aria-label="Toggle Theme"
            >
              {theme === 'light' ? <HiMoon className="w-5.5 h-5.5" /> : <HiSun className="w-5.5 h-5.5" />}
            </button>

            {/* Notifications Toggle */}
            <div className="relative">
              <button
                onClick={() => setIsNotificationOpen(!isNotificationOpen)}
                className="p-2 rounded-xl text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-850 transition-colors relative"
              >
                <HiBell className="w-5.5 h-5.5" />
                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-accent-500 rounded-full ring-2 ring-white dark:ring-gray-900"></span>
              </button>

              {/* Notifications Panel */}
              {isNotificationOpen && (
                <>
                  <div className="fixed inset-0 z-20" onClick={() => setIsNotificationOpen(false)}></div>
                  <div className="absolute right-0 mt-2 w-80 glass-card rounded-2xl shadow-lg border border-gray-200/60 dark:border-gray-800/60 z-30 p-4 animate-scale-in">
                    <div className="flex items-center justify-between pb-3 border-b border-gray-100 dark:border-gray-800">
                      <h3 className="font-semibold text-gray-800 dark:text-gray-200 flex items-center gap-2">
                        <MdNotifications className="text-primary-500" /> Notifications
                      </h3>
                      <button className="text-xs text-primary-600 dark:text-primary-400 hover:underline">Mark all read</button>
                    </div>
                    <div className="py-2 space-y-3 max-h-60 overflow-y-auto">
                      {notifications.map((n) => (
                        <div key={n.id} className="text-xs group hover:bg-gray-50 dark:hover:bg-gray-850 p-2 rounded-lg transition-colors">
                          <h4 className="font-semibold text-gray-900 dark:text-white group-hover:text-primary-600 dark:group-hover:text-primary-400">{n.title}</h4>
                          <p className="text-gray-500 dark:text-gray-400 mt-0.5">{n.body}</p>
                          <span className="text-[10px] text-gray-400 mt-1 block">{n.time}</span>
                        </div>
                      ))}
                    </div>
                    <div className="pt-2 border-t border-gray-100 dark:border-gray-800 text-center">
                      <button 
                        onClick={() => {
                          setIsNotificationOpen(false)
                          navigate(`/${user.role}/notifications`)
                        }} 
                        className="text-xs text-primary-600 dark:text-primary-400 font-medium hover:underline w-full"
                      >
                        View all notifications
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Profile Dropdown */}
            <div className="relative">
              <button
                onClick={() => setIsProfileDropdownOpen(!isProfileDropdownOpen)}
                className="flex items-center gap-2 pl-2 pr-1 py-1 rounded-full border border-gray-200/50 dark:border-gray-800/50 bg-white/40 dark:bg-gray-900/40 hover:bg-white/80 dark:hover:bg-gray-900/80 transition-all shadow-sm"
              >
                <img
                  src={user.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100'}
                  alt={user.name}
                  className="w-7 h-7 rounded-full object-cover"
                />
                <span className="hidden md:inline text-xs font-semibold text-gray-700 dark:text-gray-300 max-w-[100px] truncate">{user.name.split(' ')[0]}</span>
                <HiChevronDown className="w-4 h-4 text-gray-400" />
              </button>

              {/* Profile Menu */}
              {isProfileDropdownOpen && (
                <>
                  <div className="fixed inset-0 z-20" onClick={() => setIsProfileDropdownOpen(false)}></div>
                  <div className="absolute right-0 mt-2 w-56 glass-card rounded-2xl shadow-lg border border-gray-200/60 dark:border-gray-800/60 z-30 p-2 animate-scale-in">
                    <div className="px-3 py-2 border-b border-gray-100 dark:border-gray-800">
                      <p className="text-xs font-bold text-gray-900 dark:text-white truncate">{user.name}</p>
                      <p className="text-[10px] text-gray-400 truncate">{user.email}</p>
                    </div>
                    <div className="p-1 space-y-0.5">
                      <Link
                        to={`/${user.role}/profile`}
                        onClick={() => setIsProfileDropdownOpen(false)}
                        className="flex items-center gap-2 px-3 py-2 text-xs text-gray-750 dark:text-gray-350 hover:bg-gray-100 dark:hover:bg-gray-850 rounded-lg transition-colors"
                      >
                        <HiUser className="w-4 h-4 text-gray-400" />
                        My Profile
                      </Link>
                      <Link
                        to={`/${user.role}/settings`}
                        onClick={() => setIsProfileDropdownOpen(false)}
                        className="flex items-center gap-2 px-3 py-2 text-xs text-gray-750 dark:text-gray-350 hover:bg-gray-100 dark:hover:bg-gray-850 rounded-lg transition-colors"
                      >
                        <HiCog className="w-4 h-4 text-gray-400" />
                        Account Settings
                      </Link>
                    </div>
                    <div className="p-1 border-t border-gray-100 dark:border-gray-800">
                      <button
                        onClick={() => {
                          setIsProfileDropdownOpen(false)
                          handleLogout()
                        }}
                        className="flex items-center gap-2 w-full px-3 py-2 text-xs text-red-600 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-lg transition-colors"
                      >
                        <HiOutlineLogout className="w-4 h-4 text-red-500" />
                        Sign Out
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </header>

        {/* Content Viewport */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 bg-gray-50/50 dark:bg-gray-950/50">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
          >
            <Outlet />
          </motion.div>
        </main>
      </div>
    </div>
  )
}
