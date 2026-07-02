import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'react-hot-toast'
import api from '../../utils/api'
import { useAuth } from '../../context/AuthContext'
import { 
  mockStudents, mockRooms, mockComplaints, 
  mockLeaves, mockVisitors, mockPayments, mockMessMenu 
} from '../../mock'
import Button from '../../components/Button'
import Input from '../../components/Input'
import Select from '../../components/Select'
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../../components/Card'
import Badge from '../../components/Badge'
import { 
  MdRoom, MdCalendarToday, MdReportProblem, 
  MdPerson, MdVerified, MdMenuBook, MdSend 
} from 'react-icons/md'

// ----------------- 1. STUDENT PROFILE -----------------
const profileSchema = z.object({
  phone: z.string().min(10, 'Valid phone number is required'),
  parentPhone: z.string().min(10, 'Valid phone number is required'),
  course: z.string().min(2, 'Course name is required'),
})
type ProfileValues = z.infer<typeof profileSchema>

export function StudentProfile() {
  const { user } = useAuth()
  const student = mockStudents.find((s) => s.id === user?.id) || mockStudents[0]
  const [isEditing, setIsEditing] = useState(false)

  const { register, handleSubmit, formState: { errors } } = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      phone: student.phone,
      parentPhone: student.parentPhone,
      course: student.course,
    }
  })

  const onSubmit = (_data: ProfileValues) => {
    toast.success('Profile updated successfully!')
    setIsEditing(false)
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 text-left">
      <Card className="lg:col-span-1">
        <CardContent className="flex flex-col items-center text-center pt-8">
          <img src={student.avatar} alt={student.name} className="w-24 h-24 rounded-full border-4 border-primary-500/20 object-cover mb-4" />
          <h2 className="text-xl font-bold text-gray-905 dark:text-white">{student.name}</h2>
          <p className="text-xs text-primary-600 dark:text-primary-400 font-semibold mb-2">{student.course}</p>
          <Badge variant="success">Active Student</Badge>
          
          <div className="w-full mt-6 border-t border-gray-100 dark:border-gray-800 pt-6 space-y-3.5 text-left text-xs">
            <p className="text-gray-500 dark:text-gray-400"><strong>Student ID:</strong> {student.id}</p>
            <p className="text-gray-500 dark:text-gray-400"><strong>Year:</strong> Year {student.year}</p>
            <p className="text-gray-500 dark:text-gray-400"><strong>Hostel:</strong> {student.hostelName}</p>
            <p className="text-gray-500 dark:text-gray-400"><strong>Room:</strong> {student.roomNumber}</p>
          </div>
        </CardContent>
      </Card>

      <Card className="lg:col-span-2">
        <CardHeader className="flex flex-row justify-between items-center">
          <div>
            <CardTitle>Information Details</CardTitle>
            <CardDescription>View and manage contact credentials</CardDescription>
          </div>
          <Button variant="outline" size="sm" onClick={() => setIsEditing(!isEditing)}>
            {isEditing ? 'Cancel' : 'Edit Profile'}
          </Button>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <Input label="Email Address" value={student.email} disabled />
              <Input label="Phone Number" placeholder="+91 99999 88888" error={errors.phone?.message} disabled={!isEditing} {...register('phone')} />
              <Input label="Parent Name" value={student.parentName} disabled />
              <Input label="Parent Contact" placeholder="+91 88888 77777" error={errors.parentPhone?.message} disabled={!isEditing} {...register('parentPhone')} />
            </div>
            <Input label="Registered Course" placeholder="B.Tech Computer Science" error={errors.course?.message} disabled={!isEditing} {...register('course')} />

            {isEditing && (
              <div className="flex justify-end gap-2 pt-2 border-t border-gray-150/50 dark:border-gray-800/40">
                <Button type="submit" size="sm">Save Changes</Button>
              </div>
            )}
          </form>
        </CardContent>
      </Card>
    </div>
  )
}

// ----------------- 2. ROOM DETAILS -----------------
export function RoomDetails() {
  const [room, setRoom] = useState<any | null>(null)
  const [allocatedRoomNumber, setAllocatedRoomNumber] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const fetchRoomDetails = async () => {
      try {
        const profileRes = await api.get('/student/profile')
        const roomNo = profileRes.data.data?.roomNumber

        if (!roomNo) {
          setAllocatedRoomNumber(null)
          setRoom(null)
          return
        }

        setAllocatedRoomNumber(roomNo)

        const res = await api.get(`/rooms?search=${roomNo}`)
        if (res.data.success && res.data.data.length > 0) {
          const match = res.data.data.find((r: any) => r.roomNumber === roomNo)
          if (match) {
            setRoom({
              roomNumber: match.roomNumber,
              hostelName: match.hostelName,
              type: match.type,
              capacity: match.capacity,
              occupiedCount: match.occupiedCount,
              rentPerSemester: match.rentPerSemester,
              facilities: match.facilities || [],
              occupants: match.occupants ? match.occupants.map((o: any) => ({
                id: o._id,
                name: o.name,
                email: o.email
              })) : []
            })
          }
        }
      } catch (err) {
        toast.error('Failed to load room details.')
      } finally {
        setIsLoading(false)
      }
    }

    fetchRoomDetails()
  }, [])

  if (isLoading) {
    return <div className="text-center py-8 text-xs text-gray-500">Loading room information...</div>
  }

  if (!allocatedRoomNumber || !room) {
    return (
      <Card className="text-left">
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><MdRoom className="text-gray-400" /> Room Status: Unallocated</CardTitle>
          <CardDescription>No room has been assigned yet</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-xs text-gray-550 dark:text-gray-400">
            You are currently not allocated to a hostel room. Please consult with the Warden for room allocation details.
          </p>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 text-left">
      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><MdRoom className="text-primary-500" /> Room Status: {room.roomNumber}</CardTitle>
          <CardDescription>{room.hostelName}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-3 gap-4 text-center">
            <div className="p-3 bg-gray-50/50 dark:bg-gray-950/20 border border-gray-100 dark:border-gray-850 rounded-xl">
              <span className="text-[10px] text-gray-400 block font-semibold uppercase mb-1">Room Type</span>
              <span className="text-sm font-bold capitalize text-gray-800 dark:text-gray-200">{room.type} Bed</span>
            </div>
            <div className="p-3 bg-gray-50/50 dark:bg-gray-950/20 border border-gray-100 dark:border-gray-850 rounded-xl">
              <span className="text-[10px] text-gray-400 block font-semibold uppercase mb-1">Capacity</span>
              <span className="text-sm font-bold text-gray-800 dark:text-gray-200">{room.occupiedCount} / {room.capacity} beds</span>
            </div>
            <div className="p-3 bg-gray-50/50 dark:bg-gray-950/20 border border-gray-100 dark:border-gray-850 rounded-xl">
              <span className="text-[10px] text-gray-400 block font-semibold uppercase mb-1">Rent / Semester</span>
              <span className="text-sm font-bold text-gray-800 dark:text-gray-200">₹{room.rentPerSemester.toLocaleString('en-IN')}</span>
            </div>
          </div>

          <div>
            <h4 className="text-xs font-bold text-gray-700 dark:text-gray-300 mb-3">Room Facilities</h4>
            <div className="flex flex-wrap gap-2">
              {room.facilities.map((fac: string) => (
                <span key={fac} className="px-3 py-1.5 text-xs font-medium rounded-xl bg-primary-50 dark:bg-primary-950/20 text-primary-700 dark:text-primary-350 border border-primary-100/50 dark:border-primary-900/30 flex items-center gap-1.5">
                  <MdVerified className="w-3.5 h-3.5" /> {fac}
                </span>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="lg:col-span-1">
        <CardHeader>
          <CardTitle>Roommates</CardTitle>
          <CardDescription>Your registered room sharing peers</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {room.occupants.map((occ: any) => (
            <div key={occ.id} className="flex items-center gap-3 p-3 bg-gray-50/50 dark:bg-gray-950/20 border border-gray-100 dark:border-gray-850 rounded-xl">
              <div className="w-8 h-8 rounded-full bg-primary-100 dark:bg-primary-950/60 text-primary-655 font-bold flex items-center justify-center text-xs">
                {occ.name.charAt(0)}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-bold text-gray-900 dark:text-white truncate">{occ.name}</p>
                <p className="text-[10px] text-gray-400 truncate">{occ.email}</p>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  )
}

// ----------------- 3. LEAVE APPLICATIONS -----------------
const leaveSchema = z.object({
  startDate: z.string().min(1, 'Start Date is required'),
  endDate: z.string().min(1, 'End Date is required'),
  reason: z.string().min(5, 'Reason must be at least 5 characters'),
})
type LeaveValues = z.infer<typeof leaveSchema>

export function LeaveApplication() {
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<LeaveValues>({
    resolver: zodResolver(leaveSchema)
  })

  const onSubmit = async (_data: LeaveValues) => {
    try {
      await api.post('/leaves', {
        startDate: _data.startDate,
        endDate: _data.endDate,
        reason: _data.reason
      })
      toast.success('Leave application submitted successfully! Warden will review.')
      reset()
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to submit leave request.')
    }
  }

  return (
    <Card className="max-w-xl mx-auto text-left">
      <CardHeader>
        <CardTitle className="flex items-center gap-2"><MdCalendarToday className="text-primary-500" /> Apply Outpass Leave</CardTitle>
        <CardDescription>Request a digital outpass approval for traveling off-campus</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Input label="Start Date" type="date" error={errors.startDate?.message} {...register('startDate')} />
            <Input label="End Date" type="date" error={errors.endDate?.message} {...register('endDate')} />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">Reason for Leave</label>
            <textarea
              className="w-full text-sm px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-800 bg-white/60 dark:bg-gray-900/60 focus:outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 text-gray-900 dark:text-white"
              placeholder="Detail reasons for leaving campus..."
              rows={3}
              {...register('reason')}
            ></textarea>
            {errors.reason?.message && <p className="mt-1 text-xs text-red-500">{errors.reason.message}</p>}
          </div>
          <Button type="submit" isLoading={isSubmitting} fullWidth>Submit Request</Button>
        </form>
      </CardContent>
    </Card>
  )
}

export function LeaveHistory() {
  const [leaves, setLeaves] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const fetchLeaves = async () => {
      try {
        const res = await api.get('/leaves/my')
        setLeaves(res.data.data)
      } catch {
        toast.error('Failed to load outpass history.')
      } finally {
        setIsLoading(false)
      }
    }
    fetchLeaves()
  }, [])

  const statusVariants = {
    pending: 'warning' as const,
    approved: 'success' as const,
    rejected: 'danger' as const,
  }

  if (isLoading) {
    return <div className="text-center py-6 text-xs text-gray-500">Loading outpass history...</div>
  }

  return (
    <Card className="text-left">
      <CardHeader>
        <CardTitle>Outpass Application History</CardTitle>
        <CardDescription>Track status logs of submitted leave applications</CardDescription>
      </CardHeader>
      <CardContent className="overflow-x-auto">
        <table className="w-full text-xs text-left border-collapse">
          <thead>
            <tr className="border-b border-gray-150 dark:border-gray-850 pb-2 text-gray-400">
              <th className="py-2.5">Leave ID</th>
              <th className="py-2.5">Start Date</th>
              <th className="py-2.5">End Date</th>
              <th className="py-2.5">Reason</th>
              <th className="py-2.5">Parent Status</th>
              <th className="py-2.5 text-right">Status</th>
            </tr>
          </thead>
          <tbody>
            {leaves.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-4 text-center text-gray-400">No outpass leave applications submitted yet.</td>
              </tr>
            ) : (
              leaves.map((leave) => {
                const normStatus = leave.status.toLowerCase()
                return (
                  <tr key={leave._id} className="border-b border-gray-100/50 dark:border-gray-900/40 hover:bg-gray-55/30 dark:hover:bg-gray-900/10">
                    <td className="py-3 font-bold">{leave._id.substring(18)}</td>
                    <td className="py-3">{new Date(leave.startDate).toLocaleDateString()}</td>
                    <td className="py-3">{new Date(leave.endDate).toLocaleDateString()}</td>
                    <td className="py-3 truncate max-w-[200px]">{leave.reason}</td>
                    <td className="py-3">
                      <Badge variant="success">Verified</Badge>
                    </td>
                    <td className="py-3 text-right">
                      <Badge variant={statusVariants[normStatus as keyof typeof statusVariants] || 'warning'}>
                        {leave.status}
                      </Badge>
                    </td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </CardContent>
    </Card>
  )
}

// ----------------- 4. COMPLAINT DETAILS -----------------
const complaintSchema = z.object({
  category: z.enum(['electrical', 'plumbing', 'wifi', 'cleaning', 'other']),
  title: z.string().min(3, 'Title is required'),
  description: z.string().min(5, 'Description is required'),
})
type ComplaintValues = z.infer<typeof complaintSchema>

export function ComplaintRaise() {
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<ComplaintValues>({
    resolver: zodResolver(complaintSchema)
  })

  const onSubmit = async (_data: ComplaintValues) => {
    const categoryMap: Record<string, string> = {
      wifi: 'Internet',
      electrical: 'Electricity',
      plumbing: 'Plumbing',
      cleaning: 'Cleaning',
      other: 'Others'
    }

    try {
      await api.post('/complaints', {
        category: categoryMap[_data.category] || 'Others',
        title: _data.title,
        description: _data.description,
        severity: 'medium'
      })
      toast.success('Complaint filed successfully! Warden notified.')
      reset()
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to submit complaint.')
    }
  }

  return (
    <Card className="max-w-xl mx-auto text-left">
      <CardHeader>
        <CardTitle className="flex items-center gap-2"><MdReportProblem className="text-primary-500" /> Raise Grievance Ticket</CardTitle>
        <CardDescription>File technical or maintenance problems inside room or hostel</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Select
            label="Issue Category"
            options={[
              { label: 'Wi-Fi & Networks', value: 'wifi' },
              { label: 'Electrical & Power', value: 'electrical' },
              { label: 'Plumbing & Pipes', value: 'plumbing' },
              { label: 'Room Cleaning & Laundry', value: 'cleaning' },
              { label: 'Other General Issues', value: 'other' },
            ]}
            error={errors.category?.message}
            {...register('category')}
          />
          <Input label="Brief Summary" placeholder="e.g. Toilet flush broken" error={errors.title?.message} {...register('title')} />
          <div>
            <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">Elaborate Details</label>
            <textarea
              className="w-full text-sm px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-800 bg-white/60 dark:bg-gray-900/60 focus:outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 text-gray-900 dark:text-white"
              placeholder="Please describe details to locate and resolve fast..."
              rows={3}
              {...register('description')}
            ></textarea>
            {errors.description?.message && <p className="mt-1 text-xs text-red-500">{errors.description.message}</p>}
          </div>
          <Button type="submit" isLoading={isSubmitting} fullWidth>Submit Ticket</Button>
        </form>
      </CardContent>
    </Card>
  )
}

export function ComplaintHistory() {
  const [complaints, setComplaints] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const fetchComplaints = async () => {
      try {
        const res = await api.get('/complaints/my')
        setComplaints(res.data.data)
      } catch {
        toast.error('Failed to load complaints history.')
      } finally {
        setIsLoading(false)
      }
    }
    fetchComplaints()
  }, [])

  const statusVariants = {
    pending: 'danger' as const,
    in_progress: 'warning' as const,
    resolved: 'success' as const,
  }

  if (isLoading) {
    return <div className="text-center py-6 text-xs text-gray-500">Loading maintenance tickets...</div>
  }

  return (
    <Card className="text-left">
      <CardHeader>
        <CardTitle>Your Maintenance Tickets</CardTitle>
        <CardDescription>Track resolution progress details of filed complaints</CardDescription>
      </CardHeader>
      <CardContent className="overflow-x-auto">
        <table className="w-full text-xs text-left border-collapse">
          <thead>
            <tr className="border-b border-gray-150 dark:border-gray-850 pb-2 text-gray-400">
              <th className="py-2.5">Ticket ID</th>
              <th className="py-2.5">Category</th>
              <th className="py-2.5">Summary</th>
              <th className="py-2.5">Date Filed</th>
              <th className="py-2.5 text-right">Status</th>
            </tr>
          </thead>
          <tbody>
            {complaints.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-4 text-center text-gray-400">No grievance tickets raised yet.</td>
              </tr>
            ) : (
              complaints.map((comp) => {
                const normStatus = comp.status.toLowerCase().replace(' ', '_').replace('-', '_')
                return (
                  <tr key={comp._id} className="border-b border-gray-100/50 dark:border-gray-900/40 hover:bg-gray-50/50 dark:hover:bg-gray-900/10">
                    <td className="py-3 font-bold">{comp._id.substring(18)}</td>
                    <td className="py-3 capitalize">{comp.category}</td>
                    <td className="py-3 truncate max-w-[200px]">{comp.title}</td>
                    <td className="py-3">{new Date(comp.createdAt).toLocaleDateString()}</td>
                    <td className="py-3 text-right">
                      <Badge variant={statusVariants[normStatus as keyof typeof statusVariants] || 'warning'}>
                        {comp.status.replace('-', ' ')}
                      </Badge>
                    </td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </CardContent>
    </Card>
  )
}// ----------------- 5. VISITOR REQUESTS -----------------
const visitorSchema = z.object({
  visitorName: z.string().min(2, 'Name is required'),
  relation: z.string().min(2, 'Relation details are required'),
  purpose: z.string().min(3, 'Purpose is required'),
  visitDate: z.string().min(1, 'Date is required'),
  mobile: z.string().min(10, 'Valid 10-digit mobile number is required'),
})
type VisitorValues = z.infer<typeof visitorSchema>

export function VisitorRequest() {
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<VisitorValues>({
    resolver: zodResolver(visitorSchema)
  })

  const onSubmit = async (_data: VisitorValues) => {
    try {
      await api.post('/visitors', {
        name: _data.visitorName,
        relation: _data.relation,
        purpose: _data.purpose,
        mobile: _data.mobile
      })
      toast.success('Visitor request filed successfully!')
      reset()
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to submit visitor request.')
    }
  }

  return (
    <Card className="max-w-xl mx-auto text-left">
      <CardHeader>
        <CardTitle>Request Visitor Pass</CardTitle>
        <CardDescription>File visitor permissions for parent/relatives arrival gates</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input label="Visitor Name" placeholder="e.g. Sanjay Sharma" error={errors.visitorName?.message} {...register('visitorName')} />
          <div className="grid grid-cols-2 gap-4">
            <Input label="Relation" placeholder="e.g. Father" error={errors.relation?.message} {...register('relation')} />
            <Input label="Visitor Mobile" placeholder="e.g. 9876543210" error={errors.mobile?.message} {...register('mobile')} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input label="Visit Date" type="date" error={errors.visitDate?.message} {...register('visitDate')} />
            <Input label="Purpose of Visit" placeholder="Deliver study items" error={errors.purpose?.message} {...register('purpose')} />
          </div>
          <Button type="submit" isLoading={isSubmitting} fullWidth>Request Pass</Button>
        </form>
      </CardContent>
    </Card>
  )
}

export function VisitorHistory() {
  const [visitors, setVisitors] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const fetchVisitors = async () => {
      try {
        const res = await api.get('/visitors/my')
        setVisitors(res.data.data)
      } catch {
        toast.error('Failed to load visitor pass history.')
      } finally {
        setIsLoading(false)
      }
    }
    fetchVisitors()
  }, [])

  const statusVariants = {
    pending: 'warning' as const,
    approved: 'success' as const,
    rejected: 'danger' as const,
    checkedin: 'info' as const,
    checkedout: 'neutral' as const
  }

  if (isLoading) {
    return <div className="text-center py-6 text-xs text-gray-500">Loading visitor pass history...</div>
  }

  return (
    <Card className="text-left">
      <CardHeader>
        <CardTitle>Visitor Pass Log History</CardTitle>
        <CardDescription>Log records of previous and pending visitor permissions</CardDescription>
      </CardHeader>
      <CardContent className="overflow-x-auto">
        <table className="w-full text-xs text-left border-collapse">
          <thead>
            <tr className="border-b border-gray-150 dark:border-gray-850 pb-2 text-gray-400">
              <th className="py-2.5">Pass ID</th>
              <th className="py-2.5">Visitor</th>
              <th className="py-2.5">Relation</th>
              <th className="py-2.5">Purpose</th>
              <th className="py-2.5">Passcode</th>
              <th className="py-2.5 text-right">Status</th>
            </tr>
          </thead>
          <tbody>
            {visitors.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-4 text-center text-gray-400">No visitor passes requested yet.</td>
              </tr>
            ) : (
              visitors.map((v) => {
                const normStatus = v.status.toLowerCase()
                return (
                  <tr key={v._id} className="border-b border-gray-100/50 dark:border-gray-900/40 hover:bg-gray-50/50 dark:hover:bg-gray-900/10">
                    <td className="py-3 font-bold">{v._id.substring(18)}</td>
                    <td className="py-3">{v.name}</td>
                    <td className="py-3">{v.relation}</td>
                    <td className="py-3">{v.purpose}</td>
                    <td className="py-3 font-mono font-bold text-primary-600 dark:text-primary-400">{v.passCode || 'N/A'}</td>
                    <td className="py-3 text-right">
                      <Badge variant={statusVariants[normStatus as keyof typeof statusVariants] || 'warning'}>
                        {v.status}
                      </Badge>
                    </td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </CardContent>
    </Card>
  )
}

// ----------------- 6. ATTENDANCE LOG -----------------
export function Attendance() {
  const [attendanceList, setAttendanceList] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const fetchAttendance = async () => {
      try {
        const res = await api.get('/attendance/my')
        setAttendanceList(res.data.data)
      } catch {
        toast.error('Failed to load attendance logs.')
      } finally {
        setIsLoading(false)
      }
    }
    fetchAttendance()
  }, [])

  if (isLoading) {
    return <div className="text-center py-6 text-xs text-gray-500">Loading attendance history...</div>
  }

  const total = attendanceList.length
  const presentCount = attendanceList.filter((log) => log.status.toLowerCase() === 'present' || log.status.toLowerCase() === 'late').length
  const leaveCount = attendanceList.filter((log) => log.status.toLowerCase() === 'on_leave' || log.status.toLowerCase() === 'on leave').length
  const absentCount = attendanceList.filter((log) => log.status.toLowerCase() === 'absent').length

  const presentPercent = total > 0 ? Math.round((presentCount / total) * 100) : 100
  const leavePercent = total > 0 ? Math.round((leaveCount / total) * 100) : 0
  const absentPercent = total > 0 ? Math.round((absentCount / total) * 100) : 0

  return (
    <Card className="text-left max-w-xl mx-auto">
      <CardHeader>
        <CardTitle>Attendance History Log</CardTitle>
        <CardDescription>Track daily check-in presence logged by warden rounds</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-4 text-center">
            <div className="p-3 bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900/30 rounded-xl">
              <span className="text-[10px] text-emerald-700 dark:text-emerald-400 block font-semibold uppercase">Present</span>
              <span className="text-xl font-bold text-emerald-800 dark:text-emerald-350">{presentPercent}%</span>
            </div>
            <div className="p-3 bg-blue-50 dark:bg-blue-950/20 border border-blue-100 dark:border-blue-900/30 rounded-xl">
              <span className="text-[10px] text-blue-700 dark:text-blue-400 block font-semibold uppercase">On Leave</span>
              <span className="text-xl font-bold text-blue-800 dark:text-blue-350">{leavePercent}%</span>
            </div>
            <div className="p-3 bg-red-50 dark:bg-red-950/20 border border-red-100 dark:border-red-900/30 rounded-xl">
              <span className="text-[10px] text-red-700 dark:text-red-450 block font-semibold uppercase">Absent</span>
              <span className="text-xl font-bold text-red-800 dark:text-red-350">{absentPercent}%</span>
            </div>
          </div>

          <div className="border-t border-gray-100 dark:border-gray-800 pt-4 space-y-2">
            {attendanceList.length === 0 ? (
              <p className="text-xs text-gray-400 text-center py-4">No attendance logs recorded in the database yet.</p>
            ) : (
              attendanceList.map((log) => {
                const logTime = log.checkInTime ? new Date(log.checkInTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '--:--'
                const statusStr = log.status.toLowerCase()
                return (
                  <div key={log._id} className="flex justify-between items-center p-3.5 bg-gray-50/50 dark:bg-gray-950/30 border border-gray-100/50 dark:border-gray-850/50 rounded-xl text-xs">
                    <div>
                      <p className="font-bold text-gray-800 dark:text-gray-200">
                        {new Date(log.date).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                      </p>
                      <span className="text-[10px] text-gray-400">Log time: {logTime}</span>
                    </div>
                    <Badge variant={statusStr === 'present' || statusStr === 'late' ? 'success' : statusStr === 'on_leave' || statusStr === 'on leave' ? 'info' : 'danger'}>
                      {log.status}
                    </Badge>
                  </div>
                )
              })
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

// ----------------- 7. MESS MENU -----------------
export function MessMenu() {
  const daysOfWeek = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday']
  const [menu, setMenu] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const fetchMenu = async () => {
      try {
        const res = await api.get('/mess/menu')
        setMenu(res.data.data)
      } catch {
        toast.error('Failed to load weekly mess menu.')
      } finally {
        setIsLoading(false)
      }
    }
    fetchMenu()
  }, [])

  const getMenuForDay = (dayName: string) => {
    const match = menu.find((item: any) => item.day.toLowerCase() === dayName.toLowerCase())
    if (match) {
      return {
        Breakfast: match.breakfast || 'Not scheduled',
        Lunch: match.lunch || 'Not scheduled',
        Snacks: match.snacks || 'Not scheduled',
        Dinner: match.dinner || 'Not scheduled'
      }
    }
    const mockDefault = mockMessMenu.days[dayName.toLowerCase() as keyof typeof mockMessMenu.days]
    return {
      Breakfast: mockDefault?.Breakfast || 'Not scheduled',
      Lunch: mockDefault?.Lunch || 'Not scheduled',
      Snacks: mockDefault?.Snacks || 'Not scheduled',
      Dinner: mockDefault?.Dinner || 'Not scheduled'
    }
  }

  if (isLoading) {
    return <div className="text-center py-6 text-xs text-gray-500">Loading weekly mess schedule...</div>
  }

  return (
    <Card className="text-left">
      <CardHeader>
        <CardTitle className="flex items-center gap-2"><MdMenuBook className="text-primary-500" /> Weekly Mess Menu Schedule</CardTitle>
        <CardDescription>Standard food configurations and timings</CardDescription>
      </CardHeader>
      <CardContent className="overflow-x-auto">
        <table className="w-full text-xs border-collapse">
          <thead>
            <tr className="border-b border-gray-200 dark:border-gray-800 text-gray-400 text-left">
              <th className="py-3 px-2 uppercase">Day</th>
              <th className="py-3 px-2">Breakfast (07:30 - 09:00)</th>
              <th className="py-3 px-2">Lunch (12:00 - 14:00)</th>
              <th className="py-3 px-2">Snacks (17:00 - 18:00)</th>
              <th className="py-3 px-2">Dinner (19:30 - 21:30)</th>
            </tr>
          </thead>
          <tbody>
            {daysOfWeek.map((day) => {
              const dayMenu = getMenuForDay(day)
              return (
                <tr key={day} className="border-b border-gray-100 dark:border-gray-900/50 hover:bg-gray-55/30 dark:hover:bg-gray-900/10">
                  <td className="py-3.5 px-2 font-bold capitalize text-primary-655">{day}</td>
                  <td className="py-3.5 px-2 text-gray-600 dark:text-gray-300">{dayMenu.Breakfast}</td>
                  <td className="py-3.5 px-2 text-gray-600 dark:text-gray-300">{dayMenu.Lunch}</td>
                  <td className="py-3.5 px-2 text-gray-600 dark:text-gray-300">{dayMenu.Snacks}</td>
                  <td className="py-3.5 px-2 text-gray-600 dark:text-gray-300">{dayMenu.Dinner}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </CardContent>
    </Card>
  )
}

// ----------------- 8. FEE DETAILS & PAYMENT HISTORY -----------------
export function FeeDetails() {
  const [profile, setProfile] = useState<any>(null)
  const [isLoading, setIsLoading] = useState(true)

  const fetchProfile = async () => {
    try {
      const res = await api.get('/student/profile')
      setProfile(res.data.data)
    } catch {
      toast.error('Failed to load fee details.')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchProfile()
  }, [])

  const handlePay = (amount: number) => {
    toast.loading('Initiating Payment Gateway...', { duration: 1000 })
    setTimeout(() => {
      toast.success(`Payment of ₹${amount.toLocaleString('en-IN')} successful! Request sent to Admin for clearance.`)
    }, 1200)
  }

  if (isLoading) {
    return <div className="text-center py-6 text-xs text-gray-500">Loading fee account details...</div>
  }

  const balanceDue = profile ? profile.balanceDue : 0

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 text-left">
      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle>Outstanding Dues</CardTitle>
          <CardDescription>Academic hostel invoices awaiting clearance</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {balanceDue === 0 ? (
            <p className="text-xs text-emerald-600 font-bold py-4 text-center">All fees paid! Good job.</p>
          ) : (
            <div className="flex justify-between items-center p-4 bg-gray-50/50 dark:bg-gray-950/20 border border-gray-100 dark:border-gray-850 rounded-2xl">
              <div>
                <h4 className="text-xs font-bold text-gray-905 dark:text-white capitalize">Hostel Semester Rent & Mess Dues</h4>
                <span className="text-[10px] text-gray-400">Invoice: INV-{profile?.studentId || 'DUE'} | Due Date: July 10, 2026</span>
              </div>
              <div className="flex items-center gap-4">
                <span className="text-sm font-bold text-red-655">₹{balanceDue.toLocaleString('en-IN')}</span>
                <Button variant="primary" size="sm" onClick={() => handlePay(balanceDue)}>Pay Now</Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="lg:col-span-1">
        <CardHeader>
          <CardTitle>Tax Benefits</CardTitle>
          <CardDescription>Generate digital 80D receipts</CardDescription>
        </CardHeader>
        <CardContent className="text-xs text-gray-500 dark:text-gray-400 space-y-3 font-light leading-relaxed">
          <p>You can request 80D certifications or rent receipts for college allowance claims directly from the admin desk portal.</p>
          <Button variant="outline" size="sm" fullWidth className="mt-2">Download Form-16 Draft</Button>
        </CardContent>
      </Card>
    </div>
  )
}

export function PaymentHistory() {
  const { user } = useAuth()
  const payments = mockPayments.filter((p) => p.studentId === user?.id && p.status === 'paid')

  return (
    <Card className="text-left">
      <CardHeader>
        <CardTitle>Payment History Receipts</CardTitle>
        <CardDescription>Log logs of cleared invoices and billing transactions</CardDescription>
      </CardHeader>
      <CardContent className="overflow-x-auto">
        <table className="w-full text-xs text-left border-collapse">
          <thead>
            <tr className="border-b border-gray-150 dark:border-gray-850 pb-2 text-gray-400">
              <th className="py-2.5">Txn ID</th>
              <th className="py-2.5">Category</th>
              <th className="py-2.5">Invoice</th>
              <th className="py-2.5">Date Paid</th>
              <th className="py-2.5">Amount</th>
              <th className="py-2.5 text-right">Receipt</th>
            </tr>
          </thead>
          <tbody>
            {payments.map((p) => (
              <tr key={p.id} className="border-b border-gray-100/50 dark:border-gray-900/40 hover:bg-gray-55/30 dark:hover:bg-gray-900/10">
                <td className="py-3 font-bold">{p.id}</td>
                <td className="py-3 capitalize">{p.category.replace('_', ' ')}</td>
                <td className="py-3">{p.invoiceNumber}</td>
                <td className="py-3">{p.paymentDate}</td>
                <td className="py-3 font-semibold text-emerald-600">₹{p.amount.toLocaleString()}</td>
                <td className="py-3 text-right">
                  <button className="text-xs font-semibold text-primary-600 hover:underline">Download PDF</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </CardContent>
    </Card>
  )
}

// ----------------- 9. NOTIFICATIONS CENTER -----------------
export function Notifications() {
  const notifications = [
    { id: 1, title: 'Geyser shutdown on Wing B', content: 'Wings B maintenance scheduled geyser testing tomorrow between 9am-3pm.', date: '30 June 2026', read: false },
    { id: 2, title: 'Menu Update July Month', content: 'Weekly dinner meal updates have been changed inside Menu settings.', date: '29 June 2026', read: true },
  ]

  return (
    <Card className="text-left max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle>Notifications Center</CardTitle>
        <CardDescription>Archive logs of notices received in this semester</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {notifications.map((n) => (
          <div key={n.id} className={`p-4 rounded-xl border transition-all ${n.read ? 'border-gray-150/40 bg-white/20 dark:border-gray-850/40 dark:bg-gray-900/20' : 'border-primary-100 bg-primary-50/10 dark:border-primary-950/20'}`}>
            <h4 className="font-bold text-xs text-gray-900 dark:text-white flex items-center justify-between">
              {n.title}
              {!n.read && <span className="w-1.5 h-1.5 rounded-full bg-primary-500"></span>}
            </h4>
            <p className="text-[11px] text-gray-500 dark:text-gray-400 mt-1 font-light leading-relaxed">{n.content}</p>
            <span className="text-[9px] text-gray-400 mt-2 block">{n.date}</span>
          </div>
        ))}
      </CardContent>
    </Card>
  )
}

// ----------------- 10. CHAT SYSTEM -----------------
export function Chat() {
  const [messages, setMessages] = useState([
    { id: 1, sender: 'Warden Rajesh', text: 'Hi all, please complete the room log updates by tonight.', time: '10:00 AM', isWarden: true },
    { id: 2, sender: 'You', text: 'Sure sir. Submitting our logs soon.', time: '10:15 AM', isWarden: false },
  ])
  const [inputText, setInputText] = useState('')

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault()
    if (!inputText.trim()) return

    const newMsg = {
      id: Date.now(),
      sender: 'You',
      text: inputText,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      isWarden: false,
    }

    setMessages([...messages, newMsg])
    setInputText('')
    
    // Fake automated response
    setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          sender: 'Warden Rajesh',
          text: 'Thanks for the quick response. Take care.',
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          isWarden: true,
        }
      ])
    }, 1500)
  }

  return (
    <Card className="max-w-2xl mx-auto h-[500px] flex flex-col text-left">
      <CardHeader className="border-b border-gray-100 dark:border-gray-800">
        <CardTitle className="flex items-center gap-2"><MdPerson className="text-primary-500" /> Support Desk Chat</CardTitle>
        <CardDescription>Direct peer and warden communications channel</CardDescription>
      </CardHeader>
      
      {/* Message Feed */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-50/20 dark:bg-gray-950/20">
        {messages.map((m) => (
          <div key={m.id} className={`flex flex-col max-w-[70%] ${m.isWarden ? 'mr-auto items-start' : 'ml-auto items-end'}`}>
            <span className="text-[10px] text-gray-400 mb-0.5">{m.sender}</span>
            <div className={`p-3 rounded-2xl text-xs leading-relaxed ${m.isWarden ? 'bg-white dark:bg-gray-900 border border-gray-200/50 dark:border-gray-800 text-gray-800 dark:text-gray-200 rounded-tl-none' : 'bg-primary-600 text-white rounded-tr-none'}`}>
              <p>{m.text}</p>
            </div>
            <span className="text-[8px] text-gray-400 mt-0.5">{m.time}</span>
          </div>
        ))}
      </div>

      {/* Input Bar */}
      <form onSubmit={handleSend} className="p-3 border-t border-gray-100 dark:border-gray-800 flex gap-2 bg-white dark:bg-gray-900">
        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder="Type message here..."
          className="flex-1 text-xs px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-800 bg-white/60 dark:bg-gray-900/60 focus:outline-none focus:border-primary-500 text-gray-900 dark:text-white"
        />
        <Button type="submit" size="sm" rightIcon={<MdSend />}>Send</Button>
      </form>
    </Card>
  )
}

// ----------------- 11. SETTINGS PANEL -----------------
export function Settings() {
  const [notifToggle, setNotifToggle] = useState(true)
  const [emailToggle, setEmailToggle] = useState(true)

  const handleSave = () => {
    toast.success('System preferences saved!')
  }

  return (
    <Card className="text-left max-w-xl mx-auto">
      <CardHeader>
        <CardTitle>System Settings</CardTitle>
        <CardDescription>Manage user notification preferences and portal configurations</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-4">
          <h4 className="text-xs font-bold text-gray-900 dark:text-white">Notification Integrations</h4>
          
          <div className="flex justify-between items-center p-3.5 bg-gray-50/50 dark:bg-gray-950/30 border border-gray-100/50 dark:border-gray-850/50 rounded-xl">
            <div>
              <p className="text-xs font-bold text-gray-800 dark:text-gray-200">Push App Alerts</p>
              <span className="text-[10px] text-gray-400">Allow outpass statuses and notice updates</span>
            </div>
            <input type="checkbox" checked={notifToggle} onChange={() => setNotifToggle(!notifToggle)} className="w-9 h-5 rounded-full bg-gray-300 checked:bg-primary-600 cursor-pointer appearance-none relative transition-colors duration-200 before:content-[''] before:absolute before:w-4 before:h-4 before:rounded-full before:bg-white before:top-0.5 before:left-0.5 checked:before:translate-x-4 before:transition-transform" />
          </div>

          <div className="flex justify-between items-center p-3.5 bg-gray-50/50 dark:bg-gray-950/30 border border-gray-100/50 dark:border-gray-850/50 rounded-xl">
            <div>
              <p className="text-xs font-bold text-gray-800 dark:text-gray-200">SMS / Email Alerts</p>
              <span className="text-[10px] text-gray-400">Email leave outpass approval summaries to parents</span>
            </div>
            <input type="checkbox" checked={emailToggle} onChange={() => setEmailToggle(!emailToggle)} className="w-9 h-5 rounded-full bg-gray-300 checked:bg-primary-600 cursor-pointer appearance-none relative transition-colors duration-200 before:content-[''] before:absolute before:w-4 before:h-4 before:rounded-full before:bg-white before:top-0.5 before:left-0.5 checked:before:translate-x-4 before:transition-transform" />
          </div>
        </div>

        <Button onClick={handleSave} fullWidth>Save Settings</Button>
      </CardContent>
    </Card>
  )
}
