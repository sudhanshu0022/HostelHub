import { Outlet, Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'
import { HiSun, HiMoon } from 'react-icons/hi'

export default function AuthLayout() {
  const { isAuthenticated, user } = useAuth()
  const { theme, toggleTheme } = useTheme()

  if (isAuthenticated && user) {
    // If already logged in, redirect to respective role dashboard
    return <Navigate to={`/${user.role}`} replace />
  }

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-gray-50 dark:bg-gray-950 text-gray-900 dark:text-gray-100 transition-colors duration-200">
      {/* Brand & Artwork Section - Hidden on Mobile */}
      <div className="hidden lg:flex flex-col justify-between p-12 bg-gradient-to-br from-primary-600 to-indigo-900 text-white relative overflow-hidden">
        {/* Soft light spheres */}
        <div className="absolute top-0 left-0 w-96 h-96 bg-blue-500/20 rounded-full blur-3xl -translate-x-12 -translate-y-12"></div>
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl translate-x-12 translate-y-12"></div>

        <div className="flex items-center gap-3 relative z-10">
          <span className="text-3xl">🏨</span>
          <span className="text-2xl font-extrabold tracking-tight font-sans">HostelHub</span>
        </div>

        <div className="max-w-md my-auto relative z-10">
          <h1 className="text-5xl font-extrabold leading-tight mb-6 font-sans">
            Smart Hostel Management.
          </h1>
          <p className="text-lg text-primary-100/90 leading-relaxed font-light">
            An all-in-one portal for students, wardens, and administrators to streamline room bookings, leave requests, complaint handling, and daily hostel administration.
          </p>
        </div>

        <div className="flex items-center justify-between text-sm text-primary-200/80 relative z-10 border-t border-white/10 pt-6">
          <p>© 2026 HostelHub. All rights reserved.</p>
          <div className="flex gap-4">
            <a href="#" className="hover:text-white transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-white transition-colors">Terms of Service</a>
          </div>
        </div>
      </div>

      {/* Main Content Form Wrapper */}
      <div className="flex flex-col justify-between p-6 sm:p-12 relative min-h-screen">
        {/* Theme Toggle Button */}
        <div className="flex justify-between items-center lg:justify-end mb-8">
          <div className="flex items-center gap-2 lg:hidden">
            <span className="text-2xl">🏨</span>
            <span className="text-xl font-bold tracking-tight">HostelHub</span>
          </div>
          <button
            onClick={toggleTheme}
            className="p-2.5 rounded-xl border border-gray-200/80 dark:border-gray-800/80 bg-white/70 dark:bg-gray-900/60 backdrop-blur-glass text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-all shadow-sm"
            aria-label="Toggle Theme"
          >
            {theme === 'light' ? <HiMoon className="w-5 h-5" /> : <HiSun className="w-5 h-5" />}
          </button>
        </div>

        <div className="my-auto w-full max-w-md mx-auto relative z-10">
          <Outlet />
        </div>

        <div className="mt-8 text-center text-xs text-gray-400 dark:text-gray-600 lg:hidden">
          <p>© 2026 HostelHub. All rights reserved.</p>
        </div>
      </div>
    </div>
  )
}
