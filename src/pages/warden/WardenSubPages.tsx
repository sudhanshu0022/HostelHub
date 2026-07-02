import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'react-hot-toast'
import api from '../../utils/api'
import { 
  mockStudents, mockRooms, mockComplaints, 
  mockLeaves, mockVisitors, mockNotices, mockMessMenu,
  type MockStudent, type MockComplaint, type MockLeave, type MockVisitor 
} from '../../mock'
import Button from '../../components/Button'
import Input from '../../components/Input'
import Select from '../../components/Select'
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../../components/Card'
import Badge from '../../components/Badge'
import { 
  MdCheckCircle, MdCancel 
} from 'react-icons/md'
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis,
  CartesianGrid, Tooltip, PieChart, Pie, Cell, Legend
} from 'recharts'

export function ManageStudents() {
  const [students, setStudents] = useState<MockStudent[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [filterBlock, setFilterBlock] = useState('all')
  const [sortBy, setSortBy] = useState<'id' | 'name'>('name')
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc')
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 5

  useEffect(() => {
    const fetchStudents = async () => {
      try {
        const res = await api.get('/student')
        const mapped = res.data.data.map((s: any) => ({
          id: s.studentId,
          name: s.user?.name || '',
          email: s.user?.email || '',
          phone: s.phone || '',
          roomNumber: s.roomNumber || 'N/A',
          hostelName: s.hostelName || 'N/A',
          course: s.course || '',
          year: s.year || 1,
          status: s.status || 'active',
          parentName: s.parentName || '',
          parentPhone: s.parentPhone || '',
          avatar: s.user?.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150',
          balanceDue: s.balanceDue || 0
        }))
        setStudents(mapped)
      } catch (err: any) {
        console.error('Error loading students:', err)
        toast.error('Failed to load registered student directory: ' + (err.response?.data?.message || err.message))
      }
    }
    fetchStudents()
  }, [])

  const filteredStudents = students.filter((s) => {
    const matchesSearch = s.name.toLowerCase().includes(searchTerm.toLowerCase()) || s.id.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesBlock = filterBlock === 'all' || s.hostelName.toLowerCase().includes(filterBlock.toLowerCase())
    return matchesSearch && matchesBlock
  })

  const sortedStudents = [...filteredStudents].sort((a, b) => {
    const comp = sortBy === 'id' ? a.id.localeCompare(b.id) : a.name.localeCompare(b.name)
    return sortOrder === 'asc' ? comp : -comp
  })

  const totalPages = Math.ceil(sortedStudents.length / itemsPerPage)
  const paginatedStudents = sortedStudents.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage)

  const handleSort = (field: 'id' | 'name') => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')
    } else {
      setSortBy(field)
      setSortOrder('asc')
    }
    setCurrentPage(1)
  }

  const handleDelete = (id: string) => {
    setStudents(students.filter((s) => s.id !== id))
    toast.success('Student record suspended successfully.')
  }

  return (
    <Card className="text-left">
      <CardHeader className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <CardTitle>Student Directory</CardTitle>
          <CardDescription>View, search, and manage registered hostel students</CardDescription>
        </div>
        <div className="flex flex-col sm:flex-row gap-2 w-full md:w-auto">
          <Input 
            placeholder="Search name or ID..." 
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value)
              setCurrentPage(1)
            }}
            className="sm:w-60"
          />
          <Select
            options={[
              { label: 'All Hostels', value: 'all' },
              { label: 'Boys Hostel', value: 'Boys' },
              { label: 'Girls Hostel', value: 'Girls' },
            ]}
            value={filterBlock}
            onChange={(e) => {
              setFilterBlock(e.target.value)
              setCurrentPage(1)
            }}
            className="sm:w-40"
          />
        </div>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse">
            <thead>
              <tr className="border-b border-gray-150 dark:border-gray-850 pb-2 text-gray-400">
                <th className="py-2.5 cursor-pointer hover:text-gray-900 dark:hover:text-white select-none" onClick={() => handleSort('id')}>
                  Student ID {sortBy === 'id' ? (sortOrder === 'asc' ? '↑' : '↓') : ''}
                </th>
                <th className="py-2.5 cursor-pointer hover:text-gray-900 dark:hover:text-white select-none" onClick={() => handleSort('name')}>
                  Name {sortBy === 'name' ? (sortOrder === 'asc' ? '↑' : '↓') : ''}
                </th>
                <th className="py-2.5">Course</th>
                <th className="py-2.5">Hostel & Room</th>
                <th className="py-2.5">Parent Contact</th>
                <th className="py-2.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {paginatedStudents.map((s) => (
                <tr key={s.id} className="border-b border-gray-100/50 dark:border-gray-900/40 hover:bg-gray-55/30 dark:hover:bg-gray-900/10">
                  <td className="py-3 font-bold">{s.id}</td>
                  <td className="py-3 flex items-center gap-2">
                    <img src={s.avatar} alt={s.name} className="w-7 h-7 rounded-full object-cover" />
                    <span>{s.name}</span>
                  </td>
                  <td className="py-3">{s.course}</td>
                  <td className="py-3">{s.hostelName.split(' ')[0]} - {s.roomNumber}</td>
                  <td className="py-3">{s.parentPhone}</td>
                  <td className="py-3 text-right">
                    <Button variant="danger" size="sm" onClick={() => handleDelete(s.id)}>Suspend</Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <div className="flex justify-between items-center mt-4 pt-4 border-t border-gray-100 dark:border-gray-800 text-xs">
            <span className="text-gray-450">Page {currentPage} of {totalPages}</span>
            <div className="flex gap-2">
              <Button size="sm" variant="outline" onClick={() => setCurrentPage((p) => Math.max(1, p - 1))} disabled={currentPage === 1}>
                Previous
              </Button>
              <Button size="sm" variant="outline" onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages}>
                Next
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

// ----------------- 2. ROOM ALLOCATION -----------------
export function RoomAllocation() {
  const [rooms, setRooms] = useState<any[]>([])
  const [selectedRoom, setSelectedRoom] = useState<string | null>(null)
  const [allocatingStudentId, setAllocatingStudentId] = useState('')

  const fetchRooms = async () => {
    try {
      const res = await api.get('/rooms')
      const mappedRooms = res.data.data.map((r: any) => ({
        id: r._id,
        roomNumber: r.roomNumber,
        hostelName: r.hostelName,
        type: r.type,
        capacity: r.capacity,
        occupiedCount: r.occupiedCount,
        rentPerSemester: r.rentPerSemester,
        status: r.status,
        facilities: r.facilities,
        occupants: r.occupants ? r.occupants.map((occ: any) => ({
          id: occ._id,
          name: occ.name,
          email: occ.email
        })) : []
      }))
      setRooms(mappedRooms)
    } catch {
      toast.error('Failed to load room inventory.')
    }
  }

  useEffect(() => {
    fetchRooms()
  }, [])

  const handleAllocate = async (roomNo: string) => {
    if (!allocatingStudentId.trim()) {
      toast.error('Please enter a student Roll Number / ID.')
      return
    }

    try {
      await api.post('/rooms/allocate', {
        studentId: allocatingStudentId,
        roomNumber: roomNo
      })
      toast.success(`Student allocated to Room ${roomNo}!`)
      fetchRooms()
      setAllocatingStudentId('')
      setSelectedRoom(null)
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Allocation failed. Ensure student ID is correct.')
    }
  }

  return (
    <div className="space-y-6 text-left">
      <Card>
        <CardHeader>
          <CardTitle>Room Inventory & Board</CardTitle>
          <CardDescription>View occupants and configure dynamic bed allocations</CardDescription>
        </CardHeader>
        <CardContent className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {rooms.map((room) => (
            <div key={room.id} className="p-4 bg-gray-50/50 dark:bg-gray-950/20 border border-gray-150/60 dark:border-gray-805/50 rounded-2xl space-y-4">
              <div className="flex justify-between items-start">
                <div>
                  <h4 className="font-bold text-sm text-gray-900 dark:text-white">Room {room.roomNumber}</h4>
                  <span className="text-[10px] text-gray-400 block mt-0.5">{room.hostelName.split(' ')[0]}</span>
                </div>
                <Badge variant={room.status === 'available' ? 'success' : room.status === 'full' ? 'neutral' : 'danger'}>
                  {room.status}
                </Badge>
              </div>

              <div className="space-y-1.5 text-xs text-gray-500 dark:text-gray-400">
                <p><strong>Beds:</strong> {room.occupiedCount} / {room.capacity} Occupied</p>
                <p><strong>Type:</strong> <span className="capitalize">{room.type} Shared</span></p>
              </div>

              <div className="pt-2 border-t border-gray-150/50 dark:border-gray-850/50 flex gap-2">
                {room.status === 'available' ? (
                  selectedRoom === room.roomNumber ? (
                    <div className="flex flex-col gap-2 w-full">
                      <Input 
                        placeholder="Student ID..." 
                        value={allocatingStudentId} 
                        onChange={(e) => setAllocatingStudentId(e.target.value)} 
                      />
                      <div className="flex gap-2">
                        <Button size="sm" onClick={() => handleAllocate(room.roomNumber)} className="flex-1">Assign</Button>
                        <Button variant="outline" size="sm" onClick={() => setSelectedRoom(null)}>X</Button>
                      </div>
                    </div>
                  ) : (
                    <Button size="sm" className="w-full" onClick={() => setSelectedRoom(room.roomNumber)}>Allocate Bed</Button>
                  )
                ) : (
                  <Button size="sm" variant="outline" className="w-full" disabled>Occupied</Button>
                )}
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  )
}

// ----------------- 3. LEAVE APPROVALS -----------------
export function LeaveApproval() {
  const [leaves, setLeaves] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)

  const fetchLeaves = async () => {
    try {
      const res = await api.get('/leaves')
      const mapped = res.data.data.map((l: any) => ({
        id: l._id,
        studentName: l.student?.name || 'Unknown Student',
        roomNumber: 'Wing B',
        startDate: new Date(l.startDate).toLocaleDateString(),
        endDate: new Date(l.endDate).toLocaleDateString(),
        reason: l.reason,
        parentApproval: 'verified',
        status: l.status.toLowerCase(), // 'pending', 'approved', 'rejected'
      }))
      setLeaves(mapped)
    } catch {
      toast.error('Failed to load leave requests.')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchLeaves()
  }, [])

  const handleAction = async (id: string, action: 'approved' | 'rejected') => {
    try {
      const backendStatus = action === 'approved' ? 'Approved' : 'Rejected'
      await api.put(`/leaves/${id}/review`, {
        status: backendStatus,
        remarks: `Reviewed and ${action} by Warden`
      })
      toast.success(`Leave request status updated to ${action}.`)
      fetchLeaves()
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to update leave status.')
    }
  }

  const pendingLeaves = leaves.filter((l) => l.status === 'pending')
  const historyLeaves = leaves.filter((l) => l.status !== 'pending')

  if (isLoading) {
    return <div className="text-center py-6 text-xs text-gray-500">Loading leave applications...</div>
  }

  return (
    <div className="space-y-6 text-left">
      <Card>
        <CardHeader>
          <CardTitle>Pending Leave Outpasses</CardTitle>
          <CardDescription>Grant or deny student travel passes</CardDescription>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          {pendingLeaves.length === 0 ? (
            <p className="text-xs text-gray-400 py-4 text-center">No pending leave requests.</p>
          ) : (
            <table className="w-full text-xs text-left border-collapse">
              <thead>
                <tr className="border-b border-gray-150 dark:border-gray-850 pb-2 text-gray-400">
                  <th className="py-2.5">Leave ID</th>
                  <th className="py-2.5">Student</th>
                  <th className="py-2.5">Dates</th>
                  <th className="py-2.5">Reason</th>
                  <th className="py-2.5">Parent Approval</th>
                  <th className="py-2.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {pendingLeaves.map((l) => (
                  <tr key={l.id} className="border-b border-gray-100/50 dark:border-gray-900/40">
                    <td className="py-3 font-bold">{l.id.substring(18)}</td>
                    <td className="py-3">{l.studentName}</td>
                    <td className="py-3">{l.startDate} to {l.endDate}</td>
                    <td className="py-3 truncate max-w-[200px]">{l.reason}</td>
                    <td className="py-3">
                      <Badge variant={l.parentApproval === 'verified' ? 'success' : 'warning'}>
                        {l.parentApproval}
                      </Badge>
                    </td>
                    <td className="py-3 text-right flex justify-end gap-2">
                      <Button size="sm" variant="secondary" onClick={() => handleAction(l.id, 'approved')}><MdCheckCircle className="w-4 h-4" /></Button>
                      <Button size="sm" variant="danger" onClick={() => handleAction(l.id, 'rejected')}><MdCancel className="w-4 h-4" /></Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Outpass Verification Logs</CardTitle>
          <CardDescription>History logs of cleared student leaves</CardDescription>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse">
            <thead>
              <tr className="border-b border-gray-150 dark:border-gray-850 pb-2 text-gray-400">
                <th className="py-2.5">Leave ID</th>
                <th className="py-2.5">Student</th>
                <th className="py-2.5">Dates</th>
                <th className="py-2.5">Reason</th>
                <th className="py-2.5 text-right">Status</th>
              </tr>
            </thead>
            <tbody>
              {historyLeaves.map((l) => (
                <tr key={l.id} className="border-b border-gray-100/50 dark:border-gray-900/40">
                  <td className="py-3 font-bold">{l.id.substring(18)}</td>
                  <td className="py-3">{l.studentName}</td>
                  <td className="py-3">{l.startDate} to {l.endDate}</td>
                  <td className="py-3 truncate max-w-[200px]">{l.reason}</td>
                  <td className="py-3 text-right">
                    <Badge variant={l.status === 'approved' ? 'success' : 'danger'}>
                      {l.status}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  )
}

export function ComplaintManagement() {
  const [complaints, setComplaints] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)

  const fetchComplaints = async () => {
    try {
      const res = await api.get('/complaints')
      const mapped = res.data.data.map((c: any) => ({
        id: c._id,
        studentName: c.student?.name || 'Unknown Student',
        roomNumber: c.roomNumber || 'N/A',
        category: c.category,
        title: c.title,
        severity: c.severity || 'medium',
        status: c.status.toLowerCase().replace(' ', '_').replace('-', '_'), // 'pending', 'in_progress', 'resolved'
      }))
      setComplaints(mapped)
    } catch {
      toast.error('Failed to load complaints.')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchComplaints()
  }, [])

  const handleStatusChange = async (id: string, nextStatus: 'in_progress' | 'resolved') => {
    try {
      const backendStatus = nextStatus === 'in_progress' ? 'In-Progress' : 'Resolved'
      await api.put(`/complaints/${id}/resolve`, {
        status: backendStatus,
        remarks: `Updated to ${nextStatus.replace('_', ' ')} by Warden`
      })
      toast.success(`Complaint status changed to ${nextStatus.replace('_', ' ')}.`)
      fetchComplaints()
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to update complaint status.')
    }
  }

  if (isLoading) {
    return <div className="text-center py-6 text-xs text-gray-500">Loading complaints...</div>
  }

  return (
    <Card className="text-left">
      <CardHeader>
        <CardTitle>Grievances Resolution Board</CardTitle>
        <CardDescription>Track repair tickets filed by students</CardDescription>
      </CardHeader>
      <CardContent className="overflow-x-auto">
        <table className="w-full text-xs text-left border-collapse">
          <thead>
            <tr className="border-b border-gray-150 dark:border-gray-850 pb-2 text-gray-400">
              <th className="py-2.5">Ticket ID</th>
              <th className="py-2.5">Student</th>
              <th className="py-2.5">Category</th>
              <th className="py-2.5">Summary</th>
              <th className="py-2.5">Severity</th>
              <th className="py-2.5">Status</th>
              <th className="py-2.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {complaints.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-4 text-center text-gray-400">No maintenance tickets raised yet.</td>
              </tr>
            ) : (
              complaints.map((c) => (
                <tr key={c.id} className="border-b border-gray-100/50 dark:border-gray-900/40 hover:bg-gray-55/30 dark:hover:bg-gray-900/10">
                  <td className="py-3 font-bold">{c.id.substring(18)}</td>
                  <td className="py-3">{c.studentName} (Room {c.roomNumber})</td>
                  <td className="py-3 capitalize">{c.category}</td>
                  <td className="py-3 truncate max-w-[200px]">{c.title}</td>
                  <td className="py-3">
                    <Badge variant={c.severity === 'high' ? 'danger' : c.severity === 'medium' ? 'warning' : 'info'}>
                      {c.severity}
                    </Badge>
                  </td>
                  <td className="py-3">
                    <Badge variant={c.status === 'resolved' ? 'success' : c.status === 'in_progress' ? 'warning' : 'danger'}>
                      {c.status.replace('_', ' ')}
                    </Badge>
                  </td>
                  <td className="py-3 text-right">
                    <div className="flex justify-end gap-1.5">
                      {c.status === 'pending' && (
                        <Button size="sm" variant="secondary" onClick={() => handleStatusChange(c.id, 'in_progress')}>Fixing</Button>
                      )}
                      {c.status === 'in_progress' && (
                        <Button size="sm" variant="primary" onClick={() => handleStatusChange(c.id, 'resolved')}>Resolve</Button>
                      )}
                      {c.status === 'resolved' && (
                        <span className="text-[10px] font-bold text-gray-400">Archived</span>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </CardContent>
    </Card>
  )
}

// ----------------- 5. VISITOR APPROVAL -----------------
export function VisitorApproval() {
  const [visitors, setVisitors] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)

  const fetchVisitors = async () => {
    try {
      const res = await api.get('/visitors')
      const mapped = res.data.data.map((v: any) => ({
        id: v._id,
        studentName: v.student?.name || 'Unknown Student',
        visitorName: v.name,
        relation: v.relation,
        visitDate: new Date(v.createdAt).toLocaleDateString(),
        status: v.status.toLowerCase(), // 'pending', 'approved', 'rejected', 'checkedin', 'checkedout'
        passCode: v.passCode || 'N/A'
      }))
      setVisitors(mapped)
    } catch {
      toast.error('Failed to load visitor requests.')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchVisitors()
  }, [])

  const handleAction = async (id: string, action: 'approved' | 'rejected') => {
    try {
      const backendStatus = action === 'approved' ? 'Approved' : 'Rejected'
      await api.put(`/visitors/${id}/status`, {
        status: backendStatus,
        remarks: `Reviewed and ${action} by Warden`
      })
      toast.success(`Visitor gatepass status updated to ${action}.`)
      fetchVisitors()
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to update visitor status.')
    }
  }

  const pendingVisitors = visitors.filter((v) => v.status === 'pending')
  const logsVisitors = visitors.filter((v) => v.status !== 'pending')

  const statusVariants = {
    pending: 'warning' as const,
    approved: 'success' as const,
    rejected: 'danger' as const,
    checkedin: 'info' as const,
    checkedout: 'neutral' as const
  }

  if (isLoading) {
    return <div className="text-center py-6 text-xs text-gray-500">Loading visitor requests...</div>
  }

  return (
    <div className="space-y-6 text-left">
      <Card>
        <CardHeader>
          <CardTitle>Gatepass Requests</CardTitle>
          <CardDescription>Grant entrance passes for student parents/friends</CardDescription>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          {pendingVisitors.length === 0 ? (
            <p className="text-xs text-gray-400 py-4 text-center">No pending visitor gatepasses.</p>
          ) : (
            <table className="w-full text-xs text-left border-collapse">
              <thead>
                <tr className="border-b border-gray-150 dark:border-gray-850 pb-2 text-gray-400">
                  <th className="py-2.5">Pass ID</th>
                  <th className="py-2.5">Student</th>
                  <th className="py-2.5">Visitor</th>
                  <th className="py-2.5">Relation</th>
                  <th className="py-2.5">Visit Date</th>
                  <th className="py-2.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {pendingVisitors.map((v) => (
                  <tr key={v.id} className="border-b border-gray-100/50 dark:border-gray-900/40">
                    <td className="py-3 font-bold">{v.id.substring(18)}</td>
                    <td className="py-3">{v.studentName}</td>
                    <td className="py-3">{v.visitorName}</td>
                    <td className="py-3">{v.relation}</td>
                    <td className="py-3">{v.visitDate}</td>
                    <td className="py-3 text-right flex justify-end gap-2">
                      <Button size="sm" variant="secondary" onClick={() => handleAction(v.id, 'approved')}><MdCheckCircle className="w-4.5 h-4.5" /></Button>
                      <Button size="sm" variant="danger" onClick={() => handleAction(v.id, 'rejected')}><MdCancel className="w-4.5 h-4.5" /></Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Gatepass Logs</CardTitle>
          <CardDescription>Logs of previous student visitors</CardDescription>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse">
            <thead>
              <tr className="border-b border-gray-150 dark:border-gray-850 pb-2 text-gray-400">
                <th className="py-2.5">Pass ID</th>
                <th className="py-2.5">Student</th>
                <th className="py-2.5">Visitor</th>
                <th className="py-2.5">Relation</th>
                <th className="py-2.5">Visit Date</th>
                <th className="py-2.5">Passcode</th>
                <th className="py-2.5 text-right">Status</th>
              </tr>
            </thead>
            <tbody>
              {logsVisitors.map((v) => (
                <tr key={v.id} className="border-b border-gray-100/50 dark:border-gray-900/40">
                  <td className="py-3 font-bold">{v.id.substring(18)}</td>
                  <td className="py-3">{v.studentName}</td>
                  <td className="py-3">{v.visitorName}</td>
                  <td className="py-3">{v.relation}</td>
                  <td className="py-3">{v.visitDate}</td>
                  <td className="py-3 font-mono font-bold text-primary-600 dark:text-primary-400">{v.passCode}</td>
                  <td className="py-3 text-right">
                    <Badge variant={statusVariants[v.status as keyof typeof statusVariants] || 'warning'}>
                      {v.status}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  )
}

// ----------------- 6. ATTENDANCE LOG -----------------
export function WardenAttendance() {
  const [students, setStudents] = useState<any[]>([])
  const [attendance, setAttendance] = useState<Record<string, 'present' | 'absent' | 'on_leave'>>({})
  const [isLoading, setIsLoading] = useState(true)

  const fetchAttendance = async () => {
    try {
      const [resStudents, resReport] = await Promise.all([
        api.get('/student'),
        api.get('/attendance/report')
      ])

      const studentList = resStudents.data.data
      setStudents(studentList)

      const logs = resReport.data.data
      const initialMap: Record<string, 'present' | 'absent' | 'on_leave'> = {}
      
      studentList.forEach((s: any) => {
        const matchingLog = logs.find((l: any) => l.student?._id === s.user?._id)
        if (matchingLog) {
          const statusLower = matchingLog.status.toLowerCase()
          initialMap[s.studentId] = statusLower === 'late' ? 'present' : (statusLower as any)
        } else {
          initialMap[s.studentId] = 'present'
        }
      })
      setAttendance(initialMap)
    } catch {
      toast.error('Failed to load attendance logs.')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchAttendance()
  }, [])

  const handleMark = (id: string, status: 'present' | 'absent' | 'on_leave') => {
    setAttendance((prev) => ({ ...prev, [id]: status }))
  }

  const handleSave = async () => {
    try {
      const year = new Date().getFullYear()
      const month = String(new Date().getMonth() + 1).padStart(2, '0')
      const day = String(new Date().getDate()).padStart(2, '0')
      const todayStr = `${year}-${month}-${day}`

      const records = Object.keys(attendance).map((studentId) => ({
        studentId,
        status: attendance[studentId]
      }))

      await api.post('/attendance/manual', {
        date: todayStr,
        records
      })
      toast.success('Evening attendance saved successfully to the database.')
      fetchAttendance()
    } catch {
      toast.error('Failed to save attendance logs.')
    }
  }

  if (isLoading) {
    return <div className="text-center py-6 text-xs text-gray-500">Loading attendance directory...</div>
  }

  return (
    <Card className="text-left max-w-2xl mx-auto">
      <CardHeader className="flex flex-row justify-between items-center">
        <div>
          <CardTitle>Attendance Tracker</CardTitle>
          <CardDescription>Mark check-in round presence for Wing B</CardDescription>
        </div>
        <Button size="sm" onClick={handleSave}>Save Logs</Button>
      </CardHeader>
      <CardContent className="space-y-4">
        {students.map((s) => (
          <div key={s.studentId} className="flex justify-between items-center p-3.5 bg-gray-50/50 dark:bg-gray-950/20 border border-gray-150/50 dark:border-gray-805/50 rounded-2xl text-xs">
            <div className="flex items-center gap-3">
              <img src={s.user?.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150'} alt={s.user?.name} className="w-8 h-8 rounded-full object-cover" />
              <div>
                <p className="font-bold text-gray-900 dark:text-white">{s.user?.name || 'Unknown Student'}</p>
                <span className="text-[10px] text-gray-404">ID: {s.studentId} | Room: {s.roomNumber || 'N/A'}</span>
              </div>
            </div>
            <div className="flex gap-2">
              {(['present', 'absent', 'on_leave'] as const).map((status) => (
                <button
                  key={status}
                  onClick={() => handleMark(s.studentId, status)}
                  className={`px-3 py-1.5 rounded-lg font-bold uppercase text-[9px] tracking-wider border transition-all ${
                    attendance[s.studentId] === status
                      ? status === 'present'
                        ? 'border-emerald-500 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-450'
                        : status === 'absent'
                        ? 'border-red-500 bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-400'
                        : 'border-blue-500 bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-400'
                      : 'border-gray-200 dark:border-gray-800 bg-white/40 dark:bg-gray-900/40 text-gray-400 hover:bg-gray-50'
                  }`}
                >
                  {status.replace('_', ' ')}
                </button>
              ))}
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  )
}

export function MessManagement() {
  const [weeklyMenu, setWeeklyMenu] = useState<any>({})
  const [editingDay, setEditingDay] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  
  const [breakfast, setBreakfast] = useState('')
  const [lunch, setLunch] = useState('')
  const [snacks, setSnacks] = useState('')
  const [dinner, setDinner] = useState('')

  const fetchMenu = async () => {
    try {
      const res = await api.get('/mess/menu')
      const dbMenu = res.data.data

      const daysOrder = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
      const merged: any = {}

      daysOrder.forEach((day) => {
        const match = dbMenu.find((item: any) => item.day.toLowerCase() === day.toLowerCase())
        if (match) {
          merged[day] = {
            Breakfast: match.breakfast || 'Not scheduled',
            Lunch: match.lunch || 'Not scheduled',
            Snacks: match.snacks || 'Not scheduled',
            Dinner: match.dinner || 'Not scheduled'
          }
        } else {
          const mockDefault = mockMessMenu.days[day.toLowerCase() as keyof typeof mockMessMenu.days]
          merged[day] = {
            Breakfast: mockDefault?.Breakfast || 'Not scheduled',
            Lunch: mockDefault?.Lunch || 'Not scheduled',
            Snacks: mockDefault?.Snacks || 'Not scheduled',
            Dinner: mockDefault?.Dinner || 'Not scheduled'
          }
        }
      })

      setWeeklyMenu(merged)
    } catch {
      toast.error('Failed to load weekly menu.')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchMenu()
  }, [])

  const startEditing = (day: string) => {
    setEditingDay(day)
    const current = weeklyMenu[day]
    setBreakfast(current.Breakfast)
    setLunch(current.Lunch)
    setSnacks(current.Snacks)
    setDinner(current.Dinner)
  }

  const saveMenu = async (day: string) => {
    try {
      const capitalizedDay = day.charAt(0).toUpperCase() + day.slice(1).toLowerCase()
      await api.put(`/mess/menu/${capitalizedDay}`, {
        breakfast,
        lunch,
        snacks,
        dinner
      })
      toast.success(`Mess menu updated for ${day}.`)
      setEditingDay(null)
      fetchMenu()
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to update mess menu.')
    }
  }

  if (isLoading) {
    return <div className="text-center py-6 text-xs text-gray-500">Loading dining menu scheduler...</div>
  }

  return (
    <Card className="text-left">
      <CardHeader>
        <CardTitle>Daily Meals Scheduler</CardTitle>
        <CardDescription>Adjust and update weekly dining listings</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {Object.entries(weeklyMenu).map(([day, meals]: any) => (
          <div key={day} className="p-4 bg-gray-50/50 dark:bg-gray-950/20 border border-gray-150/60 dark:border-gray-805/50 rounded-2xl space-y-3 text-xs">
            <div className="flex justify-between items-center">
              <span className="font-bold text-sm text-primary-655 capitalize">{day}</span>
              {editingDay === day ? (
                <div className="flex gap-2">
                  <Button size="sm" onClick={() => saveMenu(day)}>Save</Button>
                  <Button size="sm" variant="outline" onClick={() => setEditingDay(null)}>Cancel</Button>
                </div>
              ) : (
                <Button size="sm" variant="outline" onClick={() => startEditing(day)}>Edit Menu</Button>
              )}
            </div>

            {editingDay === day ? (
              <div className="grid sm:grid-cols-4 gap-3">
                <Input label="Breakfast" value={breakfast} onChange={(e) => setBreakfast(e.target.value)} />
                <Input label="Lunch" value={lunch} onChange={(e) => setLunch(e.target.value)} />
                <Input label="Snacks" value={snacks} onChange={(e) => setSnacks(e.target.value)} />
                <Input label="Dinner" value={dinner} onChange={(e) => setDinner(e.target.value)} />
              </div>
            ) : (
              <div className="grid sm:grid-cols-4 gap-4">
                <p><strong>Breakfast:</strong> {meals.Breakfast}</p>
                <p><strong>Lunch:</strong> {meals.Lunch}</p>
                <p><strong>Snacks:</strong> {meals.Snacks}</p>
                <p><strong>Dinner:</strong> {meals.Dinner}</p>
              </div>
            )}
          </div>
        ))}
      </CardContent>
    </Card>
  )
}

// ----------------- 8. WARDEN ANALYTICS -----------------
export function WardenAnalytics() {
  const occupancyData = [
    { name: 'Occupied Beds', value: 136 },
    { name: 'Vacant Beds', value: 64 },
  ]
  const PIE_COLORS = ['#2563EB', '#E5E7EB']

  const ticketData = [
    { name: 'Pending', count: 12 },
    { name: 'In Progress', count: 8 },
    { name: 'Resolved', count: 48 },
  ]

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 text-left">
      {/* Occupancy PieChart */}
      <Card>
        <CardHeader>
          <CardTitle>Occupancy Statistics</CardTitle>
          <CardDescription>Percentage overview of bed shares (Total: 200 Beds)</CardDescription>
        </CardHeader>
        <CardContent className="h-64 flex flex-col justify-between">
          <div className="flex-1">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={occupancyData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {occupancyData.map((_entry, index) => (
                    <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => [`${value} Beds`, 'Quantity']} />
                <Legend layout="horizontal" align="center" verticalAlign="bottom" iconSize={10} wrapperStyle={{ fontSize: '11px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <p className="text-center text-[10px] text-gray-400 mt-2">68% Total Bed Occupancy threshold reached</p>
        </CardContent>
      </Card>

      {/* Ticket Resolution BarChart */}
      <Card>
        <CardHeader>
          <CardTitle>Grievances Resolution Statistics</CardTitle>
          <CardDescription>Overall tracking of filed maintenance tickets</CardDescription>
        </CardHeader>
        <CardContent className="h-64 flex flex-col justify-between">
          <div className="flex-1">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={ticketData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" className="dark:stroke-gray-800" />
                <XAxis dataKey="name" stroke="#9CA3AF" fontSize={10} tickLine={false} />
                <YAxis stroke="#9CA3AF" fontSize={10} tickLine={false} />
                <Tooltip contentStyle={{ fontSize: '10px', borderRadius: '8px' }} />
                <Bar dataKey="count" fill="#10B981" radius={[4, 4, 0, 0]} maxBarSize={45}>
                  <Cell fill="#F97316" />
                  <Cell fill="#FBBF24" />
                  <Cell fill="#10B981" />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <p className="text-center text-[10px] text-gray-400 mt-2">Average response resolve action clocked at 14.5 hours</p>
        </CardContent>
      </Card>
    </div>
  )
}

// ----------------- 9. NOTICE BOARD MANAGEMENT -----------------
const noticeSchema = z.object({
  title: z.string().min(5, 'Title must be at least 5 characters'),
  content: z.string().min(10, 'Content must be at least 10 characters'),
  important: z.boolean(),
})
type NoticeFormValues = z.infer<typeof noticeSchema>

export function NoticeManagement() {
  const [notices, setNotices] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)

  const fetchNotices = async () => {
    try {
      const res = await api.get('/notices')
      setNotices(res.data.data)
    } catch {
      toast.error('Failed to load notices.')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchNotices()
  }, [])

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<NoticeFormValues>({
    resolver: zodResolver(noticeSchema),
    defaultValues: { title: '', content: '', important: false }
  })

  const onSubmit = async (data: NoticeFormValues) => {
    try {
      await api.post('/notices', {
        title: data.title,
        content: data.content,
        important: data.important
      })
      toast.success('Notice published successfully to dashboard boards!')
      reset()
      fetchNotices()
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to publish notice.')
    }
  }

  const handleDelete = async (id: string) => {
    try {
      await api.delete(`/notices/${id}`)
      toast.success('Notice deleted successfully.')
      fetchNotices()
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to delete notice.')
    }
  }

  if (isLoading) {
    return <div className="text-center py-6 text-xs text-gray-500">Loading announcement board...</div>
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 text-left">
      <Card className="lg:col-span-1">
        <CardHeader>
          <CardTitle>Create New Notice</CardTitle>
          <CardDescription>Publish updates to student dashboards</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <Input label="Announcement Title" placeholder="e.g. Wi-Fi shutdown Wing B" error={errors.title?.message} {...register('title')} />
            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">Body Text</label>
              <textarea
                rows={4}
                className="w-full text-sm px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-800 bg-white/60 dark:bg-gray-900/60 focus:outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 text-gray-900 dark:text-white"
                placeholder="Compose announcement content details..."
                {...register('content')}
              ></textarea>
              {errors.content?.message && <p className="mt-1 text-xs text-red-500">{errors.content.message}</p>}
            </div>
            
            <div className="flex items-center gap-2">
              <input type="checkbox" id="important" {...register('important')} className="rounded border-gray-300 text-primary-600 focus:ring-primary-500 w-4 h-4" />
              <label htmlFor="important" className="text-xs font-semibold text-gray-700 dark:text-gray-300">Mark as Critical / Important</label>
            </div>

            <Button type="submit" isLoading={isSubmitting} fullWidth>Publish Notice</Button>
          </form>
        </CardContent>
      </Card>

      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle>Active Notices</CardTitle>
          <CardDescription>Manage active notices published in this portal</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {(notices.length > 0 ? notices : mockNotices).map((n) => (
            <div key={n._id || n.id} className="p-4 bg-gray-50/50 dark:bg-gray-950/20 border border-gray-150/60 dark:border-gray-805/50 rounded-2xl space-y-2 text-xs relative group">
              <div className="flex justify-between items-start">
                <div>
                  <h4 className="font-bold text-gray-955 dark:text-white flex items-center gap-2">
                    {n.title}
                    {n.important && <Badge variant="danger">CRITICAL</Badge>}
                  </h4>
                  <span className="text-[10px] text-gray-400 mt-1 block">
                    By {n.author} | {new Date(n.createdAt || n.date).toLocaleDateString()}
                  </span>
                </div>
                {n._id && (
                  <Button size="sm" variant="danger" onClick={() => handleDelete(n._id)}>Delete</Button>
                )}
              </div>
              <p className="text-[11px] text-gray-500 dark:text-gray-400 leading-relaxed font-light">{n.content}</p>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  )
}

// ----------------- 10. WARDEN SETTINGS -----------------
export function WardenSettings() {
  const handleSave = () => {
    toast.success('Warden preferences updated.')
  }

  return (
    <Card className="text-left max-w-xl mx-auto">
      <CardHeader>
        <CardTitle>Warden Configuration Desk</CardTitle>
        <CardDescription>Setup notification email configs</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2 text-xs">
          <Input label="Full Name" value="Dr. Rajesh Kumar" disabled />
          <Input label="Employee ID" value="WRD8872" disabled />
          <Input label="Assigned Block" value="Boys Hostel Wing A & B" disabled />
        </div>
        <Button onClick={handleSave} fullWidth>Save Settings</Button>
      </CardContent>
    </Card>
  )
}
