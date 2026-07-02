import { useState, useEffect } from 'react'
import { toast } from 'react-hot-toast'
import api from '../../utils/api'
import { 
  mockStudents, mockRooms, mockPayments, 
  type MockStudent, type MockRoom, type MockPayment 
} from '../../mock'
import Button from '../../components/Button'
import Input from '../../components/Input'
import Select from '../../components/Select'
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../../components/Card'
import Badge from '../../components/Badge'
import { 
  MdReceipt, MdPeople, MdAssessment 
} from 'react-icons/md'
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis,
  CartesianGrid, Tooltip, AreaChart, Area, Legend
} from 'recharts'

// ----------------- 1. MANAGE HOSTELS -----------------
export function ManageHostels() {
  const [hostels, setHostels] = useState([
    { id: 'HST-1', name: 'Boys Hostel Wing B', warden: 'Dr. Rajesh Kumar', capacity: 120, occupied: 96 },
    { id: 'HST-2', name: 'Girls Hostel Wing A', warden: 'Mrs. K. Sunitha', capacity: 80, occupied: 40 },
  ])
  const [showAddForm, setShowAddForm] = useState(false)
  const [name, setName] = useState('')
  const [warden, setWarden] = useState('')
  const [capacity, setCapacity] = useState(100)

  const handleAdd = () => {
    if (!name.trim() || !warden.trim()) {
      toast.error('Please enter Name and Warden details.')
      return
    }
    const newH = {
      id: `HST-${Date.now()}`,
      name,
      warden,
      capacity,
      occupied: 0
    }
    setHostels([...hostels, newH])
    toast.success(`Hostel wing ${name} added successfully!`)
    setName('')
    setWarden('')
    setShowAddForm(false)
  }

  return (
    <div className="space-y-6 text-left">
      <Card>
        <CardHeader className="flex flex-row justify-between items-center">
          <div>
            <CardTitle>Manage Hostel Blocks</CardTitle>
            <CardDescription>Setup and overview active campus hostel wings</CardDescription>
          </div>
          <Button size="sm" onClick={() => setShowAddForm(!showAddForm)}>
            {showAddForm ? 'Cancel' : 'Add Hostel block'}
          </Button>
        </CardHeader>
        <CardContent>
          {showAddForm && (
            <div className="p-4 bg-gray-50/50 dark:bg-gray-950/20 border border-gray-150/60 dark:border-gray-805/50 rounded-2xl mb-6 space-y-4 max-w-md">
              <h4 className="font-bold text-xs">Register New Hostel Block</h4>
              <Input label="Hostel Wing Name" placeholder="e.g. Boys Hostel Block C" value={name} onChange={(e) => setName(e.target.value)} />
              <Input label="Warden In-charge" placeholder="e.g. Dr. Rajesh Kumar" value={warden} onChange={(e) => setWarden(e.target.value)} />
              <Input label="Total Beds Capacity" type="number" value={capacity} onChange={(e) => setCapacity(Number(e.target.value))} />
              <Button size="sm" onClick={handleAdd}>Add Wing</Button>
            </div>
          )}

          <div className="grid sm:grid-cols-2 gap-4">
            {hostels.map((h) => (
              <div key={h.id} className="p-4 bg-gray-50/50 dark:bg-gray-950/20 border border-gray-150/60 dark:border-gray-805/50 rounded-2xl space-y-3">
                <div className="flex justify-between items-center text-xs">
                  <h4 className="font-bold text-gray-900 dark:text-white">{h.name}</h4>
                  <Badge variant={h.occupied >= h.capacity ? 'neutral' : 'success'}>
                    {h.occupied >= h.capacity ? 'Full' : 'Vacant'}
                  </Badge>
                </div>
                <div className="space-y-1 text-xs text-gray-500 dark:text-gray-400">
                  <p><strong>Warden:</strong> {h.warden}</p>
                  <p><strong>Capacity:</strong> {h.occupied} / {h.capacity} beds filled</p>
                </div>
                <div className="w-full bg-gray-200 dark:bg-gray-800 rounded-full h-2">
                  <div className="bg-primary-600 h-2 rounded-full" style={{ width: `${(h.occupied / h.capacity) * 100}%` }}></div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

// ----------------- 2. MANAGE ROOMS -----------------
export function ManageRooms() {
  const [rooms, setRooms] = useState<MockRoom[]>([])
  const [showAddForm, setShowAddForm] = useState(false)
  const [roomNumber, setRoomNumber] = useState('')
  const [hostelName, setHostelName] = useState('Boys Hostel Wing B')
  const [type, setType] = useState<'single' | 'double' | 'triple'>('double')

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

  const handleAdd = async () => {
    if (!roomNumber.trim()) {
      toast.error('Please enter Room Number.')
      return
    }
    try {
      const rent = type === 'single' ? 60000 : type === 'double' ? 45000 : 35000
      await api.post('/rooms', {
        roomNumber,
        hostelName,
        type,
        rentPerSemester: rent,
        facilities: ['Wi-Fi Router']
      })
      toast.success(`Room ${roomNumber} added successfully to ${hostelName}!`)
      fetchRooms()
      setRoomNumber('')
      setShowAddForm(false)
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to add room.')
    }
  }

  return (
    <div className="space-y-6 text-left">
      <Card>
        <CardHeader className="flex flex-row justify-between items-center">
          <div>
            <CardTitle>Manage Individual Rooms</CardTitle>
            <CardDescription>Configure beds and room status records</CardDescription>
          </div>
          <Button size="sm" onClick={() => setShowAddForm(!showAddForm)}>
            {showAddForm ? 'Cancel' : 'Add Room'}
          </Button>
        </CardHeader>
        <CardContent>
          {showAddForm && (
            <div className="p-4 bg-gray-50/50 dark:bg-gray-950/20 border border-gray-150/65 dark:border-gray-805/50 rounded-2xl mb-6 space-y-4 max-w-md text-xs">
              <h4 className="font-bold">Register New Room</h4>
              <Input label="Room Number" placeholder="e.g. B-303" value={roomNumber} onChange={(e) => setRoomNumber(e.target.value)} />
              <Select 
                label="Hostel Block" 
                options={[
                  { label: 'Boys Hostel Wing B', value: 'Boys Hostel Wing B' },
                  { label: 'Girls Hostel Wing A', value: 'Girls Hostel Wing A' },
                ]}
                value={hostelName}
                onChange={(e) => setHostelName(e.target.value)}
              />
              <Select
                label="Room Sharing Type"
                options={[
                  { label: 'Single Bed', value: 'single' },
                  { label: 'Double Sharing', value: 'double' },
                  { label: 'Triple Sharing', value: 'triple' },
                ]}
                value={type}
                onChange={(e) => setType(e.target.value as any)}
              />
              <Button size="sm" onClick={handleAdd}>Create Room</Button>
            </div>
          )}

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {rooms.map((r) => (
              <div key={r.id} className="p-4 bg-gray-50/50 dark:bg-gray-950/20 border border-gray-150/60 dark:border-gray-805/50 rounded-2xl space-y-2 text-xs">
                <div className="flex justify-between items-center">
                  <h4 className="font-bold text-sm text-gray-900 dark:text-white">Room {r.roomNumber}</h4>
                  <Badge variant={r.status === 'available' ? 'success' : r.status === 'full' ? 'neutral' : 'danger'}>
                    {r.status}
                  </Badge>
                </div>
                <div className="space-y-0.5 text-gray-500 dark:text-gray-400">
                  <p><strong>Hostel:</strong> {r.hostelName.split(' ')[0]}</p>
                  <p><strong>Beds:</strong> {r.occupiedCount} / {r.capacity} Filled</p>
                  <p><strong>Rent:</strong> ₹{r.rentPerSemester.toLocaleString('en-IN')}</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export function ManageStudentsAdmin() {
  const [students, setStudents] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [sortBy, setSortBy] = useState<'id' | 'name'>('name')
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc')
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 5

  const fetchStudents = async () => {
    try {
      const res = await api.get('/student')
      const mapped = res.data.data.map((s: any) => ({
        id: s.studentId,
        name: s.user?.name || 'Unknown Student',
        avatar: s.user?.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100',
        course: s.course || '',
        year: s.year || 1,
        phone: s.phone || '',
        roomNumber: s.roomNumber || 'Not Allocated',
        hostelName: s.hostelName || 'N/A',
        parentPhone: s.parentPhone || '',
        balanceDue: s.balanceDue || 0,
        status: s.status || 'active',
      }))
      setStudents(mapped)
    } catch {
      toast.error('Failed to load student directory.')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchStudents()
  }, [])

  const filteredStudents = students.filter((s) => s.name.toLowerCase().includes(searchTerm.toLowerCase()) || s.id.toLowerCase().includes(searchTerm.toLowerCase()))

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
    toast.success('Student account removed from view.')
  }

  if (isLoading) {
    return <div className="text-center py-6 text-xs text-gray-500">Loading student master directory...</div>
  }

  return (
    <Card className="text-left">
      <CardHeader className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <CardTitle>Students Master Directory</CardTitle>
          <CardDescription>Database records of university hostel residents</CardDescription>
        </div>
        <Input 
          placeholder="Search name or ID..." 
          value={searchTerm}
          onChange={(e) => {
            setSearchTerm(e.target.value)
            setCurrentPage(1)
          }}
          className="sm:w-60"
        />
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
                <th className="py-2.5">Hostel & Room</th>
                <th className="py-2.5">Parent Contact</th>
                <th className="py-2.5">Balance Dues</th>
                <th className="py-2.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {paginatedStudents.map((s) => (
                <tr key={s.id} className="border-b border-gray-100/50 dark:border-gray-900/40">
                  <td className="py-3 font-bold">{s.id}</td>
                  <td className="py-3 flex items-center gap-2">
                    <img src={s.avatar} alt={s.name} className="w-7 h-7 rounded-full object-cover" />
                    <span>{s.name}</span>
                  </td>
                  <td className="py-3">{s.hostelName.split(' ')[0]} - {s.roomNumber}</td>
                  <td className="py-3">{s.parentPhone}</td>
                  <td className={`py-3 font-semibold ${s.balanceDue > 0 ? 'text-red-505' : 'text-emerald-600'}`}>
                    ₹{s.balanceDue.toLocaleString('en-IN')}
                  </td>
                  <td className="py-3 text-right">
                    <Button variant="danger" size="sm" onClick={() => handleDelete(s.id)}>Remove</Button>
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

// ----------------- 4. MANAGE WARDENS -----------------
export function ManageWardens() {
  const [wardens, setWardens] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [showAddForm, setShowAddForm] = useState(false)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [hostel, setHostel] = useState('Boys Hostel Wing B')

  const fetchWardens = async () => {
    try {
      const res = await api.get('/warden')
      const mapped = res.data.data.map((w: any) => ({
        id: w.employeeId,
        name: w.user?.name || 'Unknown Warden',
        email: w.user?.email || 'N/A',
        hostel: w.assignedHostel || 'N/A',
        status: w.status || 'active'
      }))
      setWardens(mapped)
    } catch {
      toast.error('Failed to load warden roster.')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchWardens()
  }, [])

  const handleAdd = async () => {
    if (!name.trim() || !email.trim()) {
      toast.error('Please enter name and email.')
      return
    }
    try {
      const generatedEmpId = `WRD-${Math.floor(1000 + Math.random() * 9000)}`
      await api.post('/auth/register', {
        name,
        email,
        password: 'Warden@123',
        role: 'warden',
        employeeId: generatedEmpId,
        assignedHostel: hostel,
        assignedWings: []
      })
      toast.success(`Warden ${name} registered successfully! Password is Warden@123`)
      setName('')
      setEmail('')
      setShowAddForm(false)
      fetchWardens()
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to register warden account.')
    }
  }

  if (isLoading) {
    return <div className="text-center py-6 text-xs text-gray-500">Loading warden roster...</div>
  }

  return (
    <div className="space-y-6 text-left">
      <Card>
        <CardHeader className="flex flex-row justify-between items-center">
          <div>
            <CardTitle>Manage Hostels Wardens</CardTitle>
            <CardDescription>Assign chief wardens to designated blocks</CardDescription>
          </div>
          <Button size="sm" onClick={() => setShowAddForm(!showAddForm)}>
            {showAddForm ? 'Cancel' : 'Register Warden'}
          </Button>
        </CardHeader>
        <CardContent>
          {showAddForm && (
            <div className="p-4 bg-gray-50/50 dark:bg-gray-950/20 border border-gray-150/65 dark:border-gray-805/50 rounded-2xl mb-6 space-y-4 max-w-md text-xs">
              <h4 className="font-bold">Register Warden Account</h4>
              <Input label="Warden Full Name" placeholder="e.g. Dr. Rajesh Kumar" value={name} onChange={(e) => setName(e.target.value)} />
              <Input label="Email Address" placeholder="e.g. rajesh@university.com" value={email} onChange={(e) => setEmail(e.target.value)} />
              <Select
                label="Assign Hostel Block"
                options={[
                  { label: 'Boys Hostel Wing B', value: 'Boys Hostel Wing B' },
                  { label: 'Girls Hostel Wing A', value: 'Girls Hostel Wing A' },
                ]}
                value={hostel}
                onChange={(e) => setHostel(e.target.value)}
              />
              <Button size="sm" onClick={handleAdd}>Create Warden</Button>
            </div>
          )}

          <div className="grid sm:grid-cols-2 gap-4">
            {wardens.map((w) => (
              <div key={w.id} className="p-4 bg-gray-50/50 dark:bg-gray-950/20 border border-gray-150/60 dark:border-gray-805/50 rounded-2xl space-y-3 text-xs">
                <div className="flex justify-between items-center">
                  <h4 className="font-bold text-sm text-gray-900 dark:text-white">{w.name}</h4>
                  <Badge variant={w.status === 'active' ? 'success' : 'neutral'}>{w.status}</Badge>
                </div>
                <div className="space-y-1 text-gray-500 dark:text-gray-400">
                  <p><strong>Employee ID:</strong> {w.id}</p>
                  <p><strong>Email:</strong> {w.email}</p>
                  <p><strong>Block:</strong> {w.hostel}</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

// ----------------- 5. FEE MANAGEMENT -----------------
export function FeeManagement() {
  const [students, setStudents] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [editingStudentId, setEditingStudentId] = useState<string | null>(null)
  const [editDuesValue, setEditDuesValue] = useState<number>(0)

  const fetchStudents = async () => {
    try {
      const res = await api.get('/student')
      setStudents(res.data.data)
    } catch {
      toast.error('Failed to load student dues.')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchStudents()
  }, [])

  const startEditing = (id: string, currentDues: number) => {
    setEditingStudentId(id)
    setEditDuesValue(currentDues)
  }

  const saveDues = async (id: string) => {
    try {
      await api.put(`/student/${id}`, {
        balanceDue: Number(editDuesValue)
      })
      toast.success('Student balance dues updated successfully!')
      setEditingStudentId(null)
      fetchStudents()
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to update balance dues.')
    }
  }

  if (isLoading) {
    return <div className="text-center py-6 text-xs text-gray-500">Loading billing accounts...</div>
  }

  return (
    <div className="space-y-6 text-left">
      <Card>
        <CardHeader>
          <CardTitle>Hostel Fees & Balance Dues Desk</CardTitle>
          <CardDescription>Review and adjust outstanding semester dues of active residents</CardDescription>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse">
            <thead>
              <tr className="border-b border-gray-150 dark:border-gray-850 pb-2 text-gray-400">
                <th className="py-2.5">Roll ID</th>
                <th className="py-2.5">Student</th>
                <th className="py-2.5">Hostel & Room</th>
                <th className="py-2.5">Outstanding Dues</th>
                <th className="py-2.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {students.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-4 text-center text-gray-400">No student records found.</td>
                </tr>
              ) : (
                students.map((s) => (
                  <tr key={s._id} className="border-b border-gray-100/50 dark:border-gray-900/40">
                    <td className="py-3 font-bold">{s.studentId}</td>
                    <td className="py-3">{s.user?.name || 'Unknown Student'}</td>
                    <td className="py-3">{s.hostelName || 'N/A'} - {s.roomNumber || 'Unallocated'}</td>
                    <td className="py-3">
                      {editingStudentId === s._id ? (
                        <div className="flex items-center gap-1.5 max-w-[120px]">
                          <span className="font-bold">₹</span>
                          <input
                            type="number"
                            value={editDuesValue}
                            onChange={(e) => setEditDuesValue(Number(e.target.value))}
                            className="w-full text-xs px-2 py-1 rounded border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none"
                          />
                        </div>
                      ) : (
                        <span className={`font-semibold ${s.balanceDue > 0 ? 'text-red-505' : 'text-emerald-600'}`}>
                          ₹{s.balanceDue.toLocaleString('en-IN')}
                        </span>
                      )}
                    </td>
                    <td className="py-3 text-right">
                      {editingStudentId === s._id ? (
                        <div className="flex justify-end gap-1.5">
                          <Button size="sm" onClick={() => saveDues(s._id)}>Save</Button>
                          <Button size="sm" variant="outline" onClick={() => setEditingStudentId(null)}>Cancel</Button>
                        </div>
                      ) : (
                        <Button size="sm" variant="outline" onClick={() => startEditing(s._id, s.balanceDue)}>Edit Dues</Button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  )
}

// ----------------- 6. SYSTEM REPORTS -----------------
export function Reports() {
  const handleExport = (reportName: string) => {
    toast.success(`Exporting ${reportName} in CSV format...`)
  }

  return (
    <Card className="text-left">
      <CardHeader>
        <CardTitle>System Reports Generator</CardTitle>
        <CardDescription>Export CSV sheets of hostel directory databases</CardDescription>
      </CardHeader>
      <CardContent className="grid sm:grid-cols-3 gap-4">
        {/* Collections */}
        <div className="p-4 bg-gray-50/50 dark:bg-gray-950/20 border border-gray-150/60 dark:border-gray-805/50 rounded-2xl flex flex-col justify-between h-40 text-xs">
          <div>
            <h4 className="font-bold text-gray-900 dark:text-white flex items-center gap-1.5"><MdReceipt className="text-primary-500" /> Collections Sheet</h4>
            <p className="text-gray-400 mt-1 font-light">List semester rent receipts and fine collections.</p>
          </div>
          <Button size="sm" variant="outline" onClick={() => handleExport('Billing Collections')}>Export CSV</Button>
        </div>

        {/* Leaves Sheet */}
        <div className="p-4 bg-gray-50/50 dark:bg-gray-950/20 border border-gray-150/60 dark:border-gray-805/50 rounded-2xl flex flex-col justify-between h-40 text-xs">
          <div>
            <h4 className="font-bold text-gray-900 dark:text-white flex items-center gap-1.5"><MdPeople className="text-secondary-500" /> Outpass History</h4>
            <p className="text-gray-400 mt-1 font-light">Logs of off-campus travel outpasses.</p>
          </div>
          <Button size="sm" variant="outline" onClick={() => handleExport('Outpass Logs')}>Export CSV</Button>
        </div>

        {/* Complaints Sheet */}
        <div className="p-4 bg-gray-50/50 dark:bg-gray-950/20 border border-gray-150/60 dark:border-gray-805/50 rounded-2xl flex flex-col justify-between h-40 text-xs">
          <div>
            <h4 className="font-bold text-gray-900 dark:text-white flex items-center gap-1.5"><MdAssessment className="text-orange-500" /> Maintenance Tickets</h4>
            <p className="text-gray-400 mt-1 font-light">Audit logs of resolved maintenance tickets.</p>
          </div>
          <Button size="sm" variant="outline" onClick={() => handleExport('Complaints logs')}>Export CSV</Button>
        </div>
      </CardContent>
    </Card>
  )
}

export function AdminAnalytics() {
  const feeStats = [
    { month: 'Jan', Paid: 120000, Pending: 45000 },
    { month: 'Feb', Paid: 150000, Pending: 30000 },
    { month: 'Mar', Paid: 180000, Pending: 20000 },
    { month: 'Apr', Paid: 210000, Pending: 15000 },
    { month: 'May', Paid: 240000, Pending: 10000 },
    { month: 'Jun', Paid: 320000, Pending: 5000 },
  ]

  const occupancyStats = [
    { name: 'Boys Wing B', Occupied: 96, Capacity: 120 },
    { name: 'Girls Wing A', Occupied: 40, Capacity: 80 },
  ]

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 text-left">
      {/* Fee Collection trends */}
      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle>Fee Collection Analytics</CardTitle>
          <CardDescription>Monthly collections comparison (Paid vs Pending dues)</CardDescription>
        </CardHeader>
        <CardContent className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={feeStats} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
              <defs>
                <linearGradient id="colorPaid" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10B981" stopOpacity={0.2}/>
                  <stop offset="95%" stopColor="#10B981" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="colorPending" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#EF4444" stopOpacity={0.2}/>
                  <stop offset="95%" stopColor="#EF4444" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" className="dark:stroke-gray-800" />
              <XAxis dataKey="month" stroke="#9CA3AF" fontSize={10} tickLine={false} />
              <YAxis stroke="#9CA3AF" fontSize={10} tickLine={false} />
              <Tooltip formatter={(val) => `₹${val}`} contentStyle={{ fontSize: '10px', borderRadius: '8px' }} />
              <Legend iconSize={10} wrapperStyle={{ fontSize: '11px' }} />
              <Area type="monotone" dataKey="Paid" stroke="#10B981" strokeWidth={2} fillOpacity={1} fill="url(#colorPaid)" />
              <Area type="monotone" dataKey="Pending" stroke="#EF4444" strokeWidth={2} fillOpacity={1} fill="url(#colorPending)" />
            </AreaChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Hostel occupancy */}
      <Card className="lg:col-span-1">
        <CardHeader>
          <CardTitle>Wing Allocations</CardTitle>
          <CardDescription>Beds distribution check</CardDescription>
        </CardHeader>
        <CardContent className="h-64 flex flex-col justify-between">
          <div className="flex-1">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={occupancyStats} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" className="dark:stroke-gray-800" />
                <XAxis dataKey="name" stroke="#9CA3AF" fontSize={10} tickLine={false} />
                <YAxis stroke="#9CA3AF" fontSize={10} tickLine={false} />
                <Tooltip contentStyle={{ fontSize: '10px', borderRadius: '8px' }} />
                <Legend iconSize={10} wrapperStyle={{ fontSize: '11px' }} />
                <Bar dataKey="Occupied" name="Occupied Beds" fill="#2563EB" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Capacity" name="Total Capacity" fill="#E5E7EB" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <p className="text-center text-[10px] text-gray-400 mt-2">NIT Campus Master bed count: 200</p>
        </CardContent>
      </Card>
    </div>
  )
}

// ----------------- 8. USER MANAGEMENT -----------------
export function UserManagement() {
  const [users, setUsers] = useState([
    { id: 1, name: 'Principal Amit Verma', email: 'amit.verma@hostelhub.com', role: 'admin', status: 'active' },
    { id: 2, name: 'Dr. Rajesh Kumar', email: 'rajesh.kumar@hostelhub.com', role: 'warden', status: 'active' },
    { id: 3, name: 'Aarav Sharma', email: 'aarav.sharma@hostelhub.com', role: 'student', status: 'active' },
  ])

  const handleToggle = (id: number) => {
    setUsers(users.map((u) => u.id === id ? { ...u, status: u.status === 'active' ? 'suspended' : 'active' } : u))
    toast.success('User access permission toggled!')
  }

  return (
    <Card className="text-left">
      <CardHeader>
        <CardTitle>User Account Access Desk</CardTitle>
        <CardDescription>Grant or suspend credentials of portal users</CardDescription>
      </CardHeader>
      <CardContent className="overflow-x-auto">
        <table className="w-full text-xs text-left border-collapse">
          <thead>
            <tr className="border-b border-gray-150 dark:border-gray-850 pb-2 text-gray-400">
              <th className="py-2.5">User</th>
              <th className="py-2.5">Email</th>
              <th className="py-2.5">System Role</th>
              <th className="py-2.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id} className="border-b border-gray-100/50 dark:border-gray-900/40">
                <td className="py-3 font-bold">{u.name}</td>
                <td className="py-3">{u.email}</td>
                <td className="py-3 capitalize">
                  <Badge variant={u.role === 'admin' ? 'danger' : u.role === 'warden' ? 'warning' : 'primary'}>
                    {u.role}
                  </Badge>
                </td>
                <td className="py-3 text-right">
                  <Button variant={u.status === 'active' ? 'danger' : 'primary'} size="sm" onClick={() => handleToggle(u.id)}>
                    {u.status === 'active' ? 'Suspend' : 'Activate'}
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </CardContent>
    </Card>
  )
}

// ----------------- 9. ROLE MANAGEMENT -----------------
export function RoleManagement() {
  return (
    <Card className="text-left">
      <CardHeader>
        <CardTitle>Role Permissions Grid</CardTitle>
        <CardDescription>Active view permissions per authorization category</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4 text-xs font-light">
        <div className="p-3 bg-gray-50/50 dark:bg-gray-950/20 border border-gray-150/60 dark:border-gray-805/50 rounded-xl space-y-1">
          <p><strong>Admin Role:</strong> Complete block management, invoice generation, user account deletion, and system auditing.</p>
        </div>
        <div className="p-3 bg-gray-50/50 dark:bg-gray-950/20 border border-gray-150/60 dark:border-gray-805/50 rounded-xl space-y-1">
          <p><strong>Warden Role:</strong> Room allocation, student list audit, daily attendance check-ins, mess menu configurations, leave approves.</p>
        </div>
        <div className="p-3 bg-gray-50/50 dark:bg-gray-950/20 border border-gray-150/60 dark:border-gray-805/50 rounded-xl space-y-1">
          <p><strong>Student Role:</strong> View room occupants, apply for leaves, pay semester rent, post grievances, and read notice boards.</p>
        </div>
      </CardContent>
    </Card>
  )
}

// ----------------- 10. SYSTEM SETTINGS -----------------
export function SystemSettings() {
  const [institute, setInstitute] = useState('National Institute of Technology')

  const handleSave = () => {
    toast.success('Global system settings saved!')
  }

  return (
    <Card className="text-left max-w-xl mx-auto">
      <CardHeader>
        <CardTitle>Global Portal configurations</CardTitle>
        <CardDescription>Setup college names and database preferences</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <Input label="Institute Name" value={institute} onChange={(e) => setInstitute(e.target.value)} />
        <Select 
          label="Default Billing Currency" 
          options={[
            { label: 'INR (₹)', value: 'inr' },
            { label: 'USD ($)', value: 'usd' }
          ]} 
        />
        <Button onClick={handleSave} fullWidth>Save Configs</Button>
      </CardContent>
    </Card>
  )
}
