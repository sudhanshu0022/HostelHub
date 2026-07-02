import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useAuth } from '../../context/AuthContext'
import api from '../../utils/api'
import { 
  mockNotices, mockComplaints, mockLeaves, 
  mockPayments, mockMessMenu 
} from '../../mock'
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../../components/Card'
import Badge from '../../components/Badge'
import { 
  MdRoom, MdPayment, MdCalendarToday, MdReportProblem,
  MdOutlineCampaign, MdOutlineMenuBook, MdDirectionsRun, MdTimeline
} from 'react-icons/md'
import {
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis,
  CartesianGrid, Tooltip
} from 'recharts'

const attendanceData = [
  { name: 'Wk 1', rate: 95 },
  { name: 'Wk 2', rate: 90 },
  { name: 'Wk 3', rate: 100 },
  { name: 'Wk 4', rate: 85 },
  { name: 'Wk 5', rate: 92 },
  { name: 'Wk 6', rate: 96 },
]

export default function StudentDashboard() {
  const { user } = useAuth()
  const [menu, setMenu] = useState<any[]>([])
  const [notices, setNotices] = useState<any[]>([])
  const [profile, setProfile] = useState<any>(null)

  useEffect(() => {
    const fetchMenu = async () => {
      try {
        const res = await api.get('/mess/menu')
        setMenu(res.data.data)
      } catch {
        // Fallback silently
      }
    }
    const fetchNotices = async () => {
      try {
        const res = await api.get('/notices')
        setNotices(res.data.data)
      } catch {
        // Fallback silently
      }
    }
    const fetchProfile = async () => {
      try {
        const res = await api.get('/student/profile')
        setProfile(res.data.data)
      } catch {
        // Fallback silently
      }
    }
    fetchMenu()
    fetchNotices()
    fetchProfile()
  }, [])

  if (!user) return null

  // Filter student specific records
  const studentComplaints = mockComplaints.filter((c) => c.studentId === user.id)
  const studentLeaves = mockLeaves.filter((l) => l.studentId === user.id)
  const pendingLeaves = studentLeaves.filter((l) => l.status === 'pending').length
  const activeComplaintsCount = studentComplaints.filter((c) => c.status !== 'resolved').length
  
  // Get active day of week for menu
  const todayName = new Date().toLocaleDateString('en-US', { weekday: 'long' })
  const matchMenu = menu.find((item: any) => item.day.toLowerCase() === todayName.toLowerCase())
  const todaysMenu = matchMenu
    ? {
        Breakfast: matchMenu.breakfast || 'Not scheduled',
        Lunch: matchMenu.lunch || 'Not scheduled',
        Snacks: matchMenu.snacks || 'Not scheduled',
        Dinner: matchMenu.dinner || 'Not scheduled'
      }
    : {
        Breakfast: mockMessMenu.days[todayName.toLowerCase() as keyof typeof mockMessMenu.days]?.Breakfast || 'Not scheduled',
        Lunch: mockMessMenu.days[todayName.toLowerCase() as keyof typeof mockMessMenu.days]?.Lunch || 'Not scheduled',
        Snacks: mockMessMenu.days[todayName.toLowerCase() as keyof typeof mockMessMenu.days]?.Snacks || 'Not scheduled',
        Dinner: mockMessMenu.days[todayName.toLowerCase() as keyof typeof mockMessMenu.days]?.Dinner || 'Not scheduled'
      }

  const roomNo = profile ? profile.roomNumber : (user.roomNumber || 'N/A')
  const hostelNameStr = profile ? profile.hostelName : (user.hostelName || 'Main Hostel')
  const balanceDue = profile ? profile.balanceDue : 0

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1 },
    },
  }

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-6"
    >
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-primary-600 to-indigo-700 text-white rounded-2xl p-6 sm:p-8 shadow-premium relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-2xl -translate-y-8 translate-x-8"></div>
        <div className="relative z-10">
          <span className="text-[10px] font-bold tracking-wider uppercase bg-white/20 px-2.5 py-1 rounded-full">
            Student Account
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold mt-3 tracking-tight">
            Welcome back, {user.name}!
          </h1>
          <p className="text-primary-100 text-sm mt-1 max-w-xl font-light">
            You are checked in to {hostelNameStr}, Room {roomNo}. Have a great day!
          </p>
        </div>
      </div>

      {/* Stats Cards Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Room Card */}
        <Card hoverable>
          <CardContent className="flex items-center gap-4">
            <div className="p-3 bg-blue-500/10 text-blue-600 dark:text-blue-400 rounded-xl">
              <MdRoom className="w-6 h-6" />
            </div>
            <div>
              <p className="text-[10px] font-bold text-gray-400 uppercase">Room Details</p>
              <h3 className="text-lg font-bold text-gray-900 dark:text-white mt-0.5">{roomNo}</h3>
              <p className="text-[10px] text-gray-450 dark:text-gray-500 mt-0.5">Double Occupancy</p>
            </div>
          </CardContent>
        </Card>

        {/* Fee Status Card */}
        <Card hoverable>
          <CardContent className="flex items-center gap-4">
            <div className="p-3 bg-red-500/10 text-red-655 rounded-xl">
              <MdPayment className="w-6 h-6" />
            </div>
            <div>
              <p className="text-[10px] font-bold text-gray-400 uppercase">Pending Dues</p>
              <h3 className="text-lg font-bold text-gray-900 dark:text-white mt-0.5">
                ₹{balanceDue.toLocaleString('en-IN')}
              </h3>
              <p className="text-[10px] text-gray-450 dark:text-gray-500 mt-0.5">Due date: July 10</p>
            </div>
          </CardContent>
        </Card>

        {/* Active Leave requests */}
        <Card hoverable>
          <CardContent className="flex items-center gap-4">
            <div className="p-3 bg-emerald-500/10 text-emerald-600 dark:text-emerald-450 rounded-xl">
              <MdCalendarToday className="w-6 h-6" />
            </div>
            <div>
              <p className="text-[10px] font-bold text-gray-400 uppercase">Active Leaves</p>
              <h3 className="text-lg font-bold text-gray-900 dark:text-white mt-0.5">
                {pendingLeaves} Pending
              </h3>
              <p className="text-[10px] text-gray-450 dark:text-gray-500 mt-0.5">1 previous approved</p>
            </div>
          </CardContent>
        </Card>

        {/* Active Complaints */}
        <Card hoverable>
          <CardContent className="flex items-center gap-4">
            <div className="p-3 bg-orange-500/10 text-orange-655 rounded-xl">
              <MdReportProblem className="w-6 h-6" />
            </div>
            <div>
              <p className="text-[10px] font-bold text-gray-400 uppercase">Active complaints</p>
              <h3 className="text-lg font-bold text-gray-900 dark:text-white mt-0.5">
                {activeComplaintsCount} Issues
              </h3>
              <p className="text-[10px] text-gray-450 dark:text-gray-500 mt-0.5">1 solved recently</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Second Row: Actions, Notices, Mess Menu */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Quick Actions & Menu */}
        <div className="space-y-6 lg:col-span-2">
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle>Quick Access Panel</CardTitle>
                <CardDescription>Common operations for quick submissions</CardDescription>
              </CardHeader>
              <CardContent className="grid grid-cols-3 gap-3">
                <Link
                  to="/student/leave/apply"
                  className="flex flex-col items-center justify-center p-4 rounded-xl border border-gray-200/50 dark:border-gray-800 bg-white/40 dark:bg-gray-900/30 hover:bg-primary-50 dark:hover:bg-primary-950/20 hover:border-primary-500 hover:text-primary-655 text-center transition-colors group"
                >
                  <MdCalendarToday className="w-6 h-6 text-gray-400 group-hover:text-primary-600 mb-2" />
                  <span className="text-[11px] font-bold">Apply Leave</span>
                </Link>
                <Link
                  to="/student/complaint/raise"
                  className="flex flex-col items-center justify-center p-4 rounded-xl border border-gray-200/50 dark:border-gray-800 bg-white/40 dark:bg-gray-900/30 hover:bg-secondary-50 dark:hover:bg-secondary-950/20 hover:border-secondary-500 hover:text-secondary-655 text-center transition-colors group"
                >
                  <MdReportProblem className="w-6 h-6 text-gray-400 group-hover:text-secondary-600 mb-2" />
                  <span className="text-[11px] font-bold">File Complaint</span>
                </Link>
                <Link
                  to="/student/visitor/request"
                  className="flex flex-col items-center justify-center p-4 rounded-xl border border-gray-200/50 dark:border-gray-800 bg-white/40 dark:bg-gray-900/30 hover:bg-accent-50 dark:hover:bg-accent-950/20 hover:border-accent-500 hover:text-accent-655 text-center transition-colors group"
                >
                  <MdDirectionsRun className="w-6 h-6 text-gray-400 group-hover:text-accent-600 mb-2" />
                  <span className="text-[11px] font-bold">Visitor Pass</span>
                </Link>
              </CardContent>
            </Card>

            {/* Attendance Chart Card */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><MdTimeline className="text-primary-500" /> Attendance History</CardTitle>
                <CardDescription>Curfew check-in rate (last 6 weeks)</CardDescription>
              </CardHeader>
              <CardContent className="h-32">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={attendanceData} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorRate" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#2563EB" stopOpacity={0.2}/>
                        <stop offset="95%" stopColor="#2563EB" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" className="dark:stroke-gray-800" />
                    <XAxis dataKey="name" stroke="#9CA3AF" fontSize={9} tickLine={false} />
                    <YAxis domain={[0, 100]} stroke="#9CA3AF" fontSize={9} tickLine={false} />
                    <Tooltip contentStyle={{ fontSize: '10px', borderRadius: '8px' }} formatter={(val) => [`${val}%`, 'Attendance']} />
                    <Area type="monotone" dataKey="rate" stroke="#2563EB" strokeWidth={2} fillOpacity={1} fill="url(#colorRate)" />
                  </AreaChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          {/* Today's Menu */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <MdOutlineMenuBook className="text-secondary-550" /> Mess Menu
                </CardTitle>
                <CardDescription>Today's listings for meals</CardDescription>
              </div>
              <Badge variant="secondary" className="capitalize">
                {todayName}
              </Badge>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {Object.entries(todaysMenu).map(([meal, items]) => (
                  <div key={meal} className="p-3 bg-gray-50/50 dark:bg-gray-950/30 border border-gray-100 dark:border-gray-850 rounded-xl text-left">
                    <span className="text-[10px] font-bold text-gray-400 block uppercase mb-1">{meal}</span>
                    <p className="text-xs font-semibold text-gray-700 dark:text-gray-300 leading-snug">{items}</p>
                  </div>
                ))}
              </div>
              <div className="mt-4 text-right">
                <Link to="/student/menu" className="text-xs font-bold text-primary-600 dark:text-primary-400 hover:underline">
                  View Weekly Schedule →
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Notices Board Widget */}
        <Card className="h-full flex flex-col">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MdOutlineCampaign className="text-primary-500 w-5 h-5 animate-pulse" /> Announcement Board
            </CardTitle>
            <CardDescription>Important campus and hostel updates</CardDescription>
          </CardHeader>
          <CardContent className="flex-1 space-y-4">
            {(notices.length > 0 ? notices : mockNotices).map((notice) => (
              <div
                key={notice._id || notice.id}
                className={`p-3.5 rounded-xl border text-left space-y-1.5 transition-all ${
                  notice.important
                    ? 'border-red-200/50 bg-red-50/20 dark:border-red-950/25 dark:bg-red-950/10'
                    : 'border-gray-150/50 bg-white/40 dark:border-gray-850/50 dark:bg-gray-900/20'
                }`}
              >
                <div className="flex justify-between items-center">
                  <h4 className="font-bold text-xs text-gray-900 dark:text-white leading-tight">
                    {notice.title}
                  </h4>
                  {notice.important && (
                    <span className="px-1.5 py-0.5 rounded text-[8px] font-extrabold uppercase bg-red-100 text-red-700 dark:bg-red-950/80 dark:text-red-400">
                      CRITICAL
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-gray-500 dark:text-gray-400 leading-relaxed font-light">
                  {notice.content}
                </p>
                <div className="flex justify-between items-center text-[10px] text-gray-400">
                  <span>Warden {notice.author}</span>
                  <span>{new Date(notice.createdAt || notice.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

      </div>
    </motion.div>
  )
}
