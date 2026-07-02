import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import api from '../../utils/api'
import { 
  mockStudents, mockRooms, mockComplaints, 
  mockLeaves, mockVisitors 
} from '../../mock'
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../../components/Card'
import Badge from '../../components/Badge'
import { 
  MdPeople, MdRoom, MdReportProblem, MdCalendarToday, 
  MdOutlineCampaign 
} from 'react-icons/md'

export default function WardenDashboard() {
  const [studentsCount, setStudentsCount] = useState(0)
  const [roomStats, setRoomStats] = useState({ occupied: 0, capacity: 0 })
  const [pendingLeaves, setPendingLeaves] = useState<any[]>([])
  const [openComplaints, setOpenComplaints] = useState<any[]>([])
  const [pendingVisitors, setPendingVisitors] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)

  const fetchDashboardData = async () => {
    try {
      const [resStudents, resRooms, resLeaves, resComplaints, resVisitors] = await Promise.all([
        api.get('/student'),
        api.get('/rooms'),
        api.get('/leaves'),
        api.get('/complaints'),
        api.get('/visitors')
      ])

      setStudentsCount(resStudents.data.data.length)

      const rooms = resRooms.data.data
      const occupied = rooms.reduce((sum: number, r: any) => sum + (r.occupiedCount || 0), 0)
      const capacity = rooms.reduce((sum: number, r: any) => sum + (r.capacity || 0), 0)
      setRoomStats({ occupied, capacity })

      const mappedLeaves = resLeaves.data.data
        .filter((l: any) => l.status.toLowerCase() === 'pending')
        .map((l: any) => ({
          id: l._id,
          studentName: l.student?.name || 'Unknown Student',
          roomNumber: 'Wing B',
          startDate: new Date(l.startDate).toLocaleDateString(),
          endDate: new Date(l.endDate).toLocaleDateString(),
          parentApproval: 'verified',
          status: l.status.toLowerCase()
        }))
      setPendingLeaves(mappedLeaves)

      const mappedComplaints = resComplaints.data.data
        .filter((c: any) => c.status.toLowerCase() !== 'resolved')
        .map((c: any) => ({
          id: c._id,
          studentName: c.student?.name || 'Unknown Student',
          roomNumber: c.roomNumber || 'N/A',
          category: c.category,
          title: c.title,
          severity: c.severity || 'medium',
          status: c.status.toLowerCase().replace(' ', '_').replace('-', '_')
        }))
      setOpenComplaints(mappedComplaints)

      const mappedVisitors = resVisitors.data.data
        .filter((v: any) => v.status.toLowerCase() === 'pending')
        .map((v: any) => ({
          id: v._id,
          studentName: v.student?.name || 'Unknown Student',
          visitorName: v.name,
          relation: v.relation,
          purpose: v.purpose,
          status: v.status.toLowerCase()
        }))
      setPendingVisitors(mappedVisitors)

    } catch (error) {
      console.error('Failed to load dashboard metrics:', error)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const occupancyRate = roomStats.capacity > 0 ? Math.round((roomStats.occupied / roomStats.capacity) * 100) : 0

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1 },
    },
  }

  if (isLoading) {
    return <div className="text-center py-6 text-xs text-gray-500">Loading operations desk dashboard...</div>
  }

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-6"
    >
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900 dark:text-white tracking-tight">Warden Operations Desk</h1>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 font-light">
            Monitor room capacities, verify outpass leaves, and handle student complaints.
          </p>
        </div>
        <div className="flex gap-2">
          <Link
            to="/warden/notices"
            className="px-4 py-2.5 text-xs font-bold bg-primary-600 hover:bg-primary-700 text-white rounded-xl shadow transition-colors flex items-center gap-1.5"
          >
            <MdOutlineCampaign className="w-4 h-4" /> Post Announcement
          </Link>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Students */}
        <Card hoverable>
          <CardContent className="flex items-center gap-4">
            <div className="p-3 bg-blue-500/10 text-blue-600 dark:text-blue-400 rounded-xl">
              <MdPeople className="w-6 h-6" />
            </div>
            <div>
              <p className="text-[10px] font-bold text-gray-400 uppercase">Students Checked-in</p>
              <h3 className="text-lg font-bold text-gray-900 dark:text-white mt-0.5">{studentsCount}</h3>
              <p className="text-[10px] text-gray-450 dark:text-gray-500 mt-0.5">Across all blocks</p>
            </div>
          </CardContent>
        </Card>

        {/* Room Occupancy */}
        <Card hoverable>
          <CardContent className="flex items-center gap-4">
            <div className="p-3 bg-emerald-500/10 text-emerald-600 dark:text-emerald-450 rounded-xl">
              <MdRoom className="w-6 h-6" />
            </div>
            <div>
              <p className="text-[10px] font-bold text-gray-400 uppercase">Room Occupancy</p>
              <h3 className="text-lg font-bold text-gray-900 dark:text-white mt-0.5">{occupancyRate}%</h3>
              <p className="text-[10px] text-gray-450 dark:text-gray-500 mt-0.5">{roomStats.occupied} / {roomStats.capacity} Beds occupied</p>
            </div>
          </CardContent>
        </Card>

        {/* Pending Leaves */}
        <Card hoverable>
          <CardContent className="flex items-center gap-4">
            <div className="p-3 bg-amber-500/10 text-amber-600 dark:text-amber-450 rounded-xl">
              <MdCalendarToday className="w-6 h-6" />
            </div>
            <div>
              <p className="text-[10px] font-bold text-gray-400 uppercase">Outpass Requests</p>
              <h3 className="text-lg font-bold text-gray-900 dark:text-white mt-0.5">{pendingLeaves.length} Pending</h3>
              <p className="text-[10px] text-gray-450 dark:text-gray-500 mt-0.5">Requires warden approval</p>
            </div>
          </CardContent>
        </Card>

        {/* Open Complaints */}
        <Card hoverable>
          <CardContent className="flex items-center gap-4">
            <div className="p-3 bg-red-500/10 text-red-655 rounded-xl">
              <MdReportProblem className="w-6 h-6" />
            </div>
            <div>
              <p className="text-[10px] font-bold text-gray-400 uppercase">Active Complaints</p>
              <h3 className="text-lg font-bold text-gray-900 dark:text-white mt-0.5">{openComplaints.length} Open</h3>
              <p className="text-[10px] text-gray-450 dark:text-gray-500 mt-0.5">Requires work orders</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Grid for Leaves, Complaints and Visitors */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 text-left">
        {/* Recent Leave Requests */}
        <Card>
          <CardHeader className="flex flex-row justify-between items-center">
            <div>
              <CardTitle>Recent Leave Applications</CardTitle>
              <CardDescription>Verify parent approvals and grant outpasses</CardDescription>
            </div>
            <Link to="/warden/leaves" className="text-xs font-bold text-primary-600 hover:underline">
              View All
            </Link>
          </CardHeader>
          <CardContent>
            {pendingLeaves.length === 0 ? (
              <p className="text-xs text-gray-400 py-4 text-center">No pending leave requests found.</p>
            ) : (
              <div className="space-y-3">
                {pendingLeaves.slice(0, 3).map((l) => (
                  <div key={l.id} className="flex justify-between items-center p-3.5 bg-gray-50/50 dark:bg-gray-950/20 border border-gray-100 dark:border-gray-850 rounded-xl text-xs">
                    <div>
                      <p className="font-bold text-gray-900 dark:text-white">{l.studentName} ({l.roomNumber})</p>
                      <span className="text-[10px] text-gray-400">Dates: {l.startDate} to {l.endDate}</span>
                    </div>
                    <Badge variant={l.parentApproval === 'verified' ? 'success' : 'warning'}>
                      Parent: {l.parentApproval}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Active Complaints */}
        <Card>
          <CardHeader className="flex flex-row justify-between items-center">
            <div>
              <CardTitle>Recent Open Complaints</CardTitle>
              <CardDescription>Grievances requiring mechanical or administrative fix</CardDescription>
            </div>
            <Link to="/warden/complaints" className="text-xs font-bold text-primary-600 hover:underline">
              View All
            </Link>
          </CardHeader>
          <CardContent>
            {openComplaints.length === 0 ? (
              <p className="text-xs text-gray-400 py-4 text-center">All complaints resolved! Excellent.</p>
            ) : (
              <div className="space-y-3">
                {openComplaints.slice(0, 3).map((c) => (
                  <div key={c.id} className="flex justify-between items-center p-3.5 bg-gray-50/50 dark:bg-gray-950/20 border border-gray-100 dark:border-gray-850 rounded-xl text-xs">
                    <div>
                      <p className="font-bold text-gray-900 dark:text-white capitalize">{c.category} : {c.title}</p>
                      <span className="text-[10px] text-gray-455">Room {c.roomNumber} | Severity:{' '}
                        <span className={c.severity === 'high' ? 'text-red-505 font-bold' : 'text-gray-450'}>
                          {c.severity}
                        </span>
                      </span>
                    </div>
                    <Badge variant={c.status === 'in_progress' ? 'warning' : 'danger'}>
                      {c.status.replace('_', ' ')}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Visitor Requests Panel */}
      <Card className="text-left">
        <CardHeader className="flex flex-row justify-between items-center">
          <div>
            <CardTitle>Pending Visitor Passes</CardTitle>
            <CardDescription>Gate clearance approvals for student visitors</CardDescription>
          </div>
          <Link to="/warden/visitors" className="text-xs font-bold text-primary-600 hover:underline">
            View All
          </Link>
        </CardHeader>
        <CardContent>
          {pendingVisitors.length === 0 ? (
            <p className="text-xs text-gray-400 py-2 text-center">No pending visitor pass approvals.</p>
          ) : (
            <div className="grid sm:grid-cols-3 gap-4">
              {pendingVisitors.slice(0, 3).map((v) => (
                <div key={v.id} className="p-4 bg-gray-50/50 dark:bg-gray-950/20 border border-gray-100 dark:border-gray-850 rounded-2xl space-y-2 text-xs">
                  <div>
                    <h4 className="font-bold text-gray-900 dark:text-white">{v.visitorName}</h4>
                    <span className="text-[10px] text-gray-405">Relation: {v.relation}</span>
                  </div>
                  <p className="text-[11px] text-gray-500 dark:text-gray-400 font-light truncate">Purpose: {v.purpose}</p>
                  <div className="pt-2 border-t border-gray-100 dark:border-gray-850 flex justify-between items-center">
                    <span className="text-[10px] font-semibold text-primary-600">Student: {v.studentName}</span>
                    <Badge variant="warning">Pending</Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  )
}
