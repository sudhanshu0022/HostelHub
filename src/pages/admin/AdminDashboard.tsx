import { motion } from 'framer-motion'
import { 
  mockStudents, mockRooms, mockPayments 
} from '../../mock'
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../../components/Card'
import { 
  MdHomeWork, MdRoom, MdPeople, MdPayment, 
  MdAdminPanelSettings, MdAssignment 
} from 'react-icons/md'

export default function AdminDashboard() {
  // Calculations
  const totalHostels = 2 // Boys & Girls Wing
  const totalRooms = mockRooms.length
  const totalStudents = mockStudents.length
  
  // Total Fee Collection sum
  const collectedFees = mockPayments
    .filter((p) => p.status === 'paid')
    .reduce((sum, p) => sum + p.amount, 0)

  // Recent system logs mock
  const systemLogs = [
    { id: 1, action: 'Warden Rajesh approved Leave pass #LV-0092', user: 'Warden Rajesh', time: '10 mins ago' },
    { id: 2, action: 'Student Aarav Sharma filed Complaint ticket #CMP-8871', user: 'Aarav Sharma', time: '1 hr ago' },
    { id: 3, action: 'Admin Amit Verma created billing invoice #TXN-9084', user: 'System Admin', time: '4 hrs ago' },
    { id: 4, action: 'Room B-102 set to MAINTENANCE status by Warden Rajesh', user: 'Warden Rajesh', time: '1 day ago' },
  ]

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
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900 dark:text-white tracking-tight flex items-center gap-2">
            <MdAdminPanelSettings className="text-primary-600" /> Admin Control Desk
          </h1>
          <p className="text-xs text-gray-550 dark:text-gray-400 mt-1 font-light">
            System overview, master registries, hostel blocks, and collection invoices.
          </p>
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Hostels */}
        <Card hoverable>
          <CardContent className="flex items-center gap-4">
            <div className="p-3 bg-blue-500/10 text-blue-600 dark:text-blue-450 rounded-xl">
              <MdHomeWork className="w-6 h-6" />
            </div>
            <div>
              <p className="text-[10px] font-bold text-gray-400 uppercase">Hostel blocks</p>
              <h3 className="text-lg font-bold text-gray-900 dark:text-white mt-0.5">{totalHostels} Active</h3>
              <p className="text-[10px] text-gray-450 dark:text-gray-500 mt-0.5">Boys & Girls wings</p>
            </div>
          </CardContent>
        </Card>

        {/* Total Rooms */}
        <Card hoverable>
          <CardContent className="flex items-center gap-4">
            <div className="p-3 bg-emerald-500/10 text-emerald-600 dark:text-emerald-450 rounded-xl">
              <MdRoom className="w-6 h-6" />
            </div>
            <div>
              <p className="text-[10px] font-bold text-gray-400 uppercase">Total Rooms</p>
              <h3 className="text-lg font-bold text-gray-900 dark:text-white mt-0.5">{totalRooms} Rooms</h3>
              <p className="text-[10px] text-gray-450 dark:text-gray-500 mt-0.5">Double / Triple sharing</p>
            </div>
          </CardContent>
        </Card>

        {/* Total Students */}
        <Card hoverable>
          <CardContent className="flex items-center gap-4">
            <div className="p-3 bg-indigo-500/10 text-indigo-600 dark:text-indigo-405 rounded-xl">
              <MdPeople className="w-6 h-6" />
            </div>
            <div>
              <p className="text-[10px] font-bold text-gray-400 uppercase">Total Occupants</p>
              <h3 className="text-lg font-bold text-gray-900 dark:text-white mt-0.5">{totalStudents} Students</h3>
              <p className="text-[10px] text-gray-450 dark:text-gray-500 mt-0.5">Across both wings</p>
            </div>
          </CardContent>
        </Card>

        {/* Collection Amount */}
        <Card hoverable>
          <CardContent className="flex items-center gap-4">
            <div className="p-3 bg-orange-500/10 text-orange-655 rounded-xl">
              <MdPayment className="w-6 h-6" />
            </div>
            <div>
              <p className="text-[10px] font-bold text-gray-400 uppercase">Total Fees Collected</p>
              <h3 className="text-lg font-bold text-gray-900 dark:text-white mt-0.5">
                ₹{collectedFees.toLocaleString('en-IN')}
              </h3>
              <p className="text-[10px] text-gray-450 dark:text-gray-500 mt-0.5">Caution / Rent semester</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main body row: Hostels overview & Audit logs */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 text-left">
        {/* Hostel blocks list */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Hostel Wing Overview</CardTitle>
            <CardDescription>Beds distribution and active warden allocations</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Wing 1 */}
            <div className="p-4 bg-gray-50/50 dark:bg-gray-950/20 border border-gray-150/60 dark:border-gray-805/50 rounded-2xl space-y-3">
              <div className="flex justify-between items-center text-xs">
                <div>
                  <h4 className="font-bold text-gray-900 dark:text-white">Boys Hostel Wing B</h4>
                  <span className="text-[10px] text-gray-400 mt-0.5 block">Warden: Dr. Rajesh Kumar</span>
                </div>
                <span className="text-xs font-bold text-primary-600">80% occupied</span>
              </div>
              <div className="w-full bg-gray-200 dark:bg-gray-800 rounded-full h-3">
                <div className="bg-primary-600 h-3 rounded-full" style={{ width: '80%' }}></div>
              </div>
            </div>

            {/* Wing 2 */}
            <div className="p-4 bg-gray-50/50 dark:bg-gray-950/20 border border-gray-150/60 dark:border-gray-805/50 rounded-2xl space-y-3">
              <div className="flex justify-between items-center text-xs">
                <div>
                  <h4 className="font-bold text-gray-900 dark:text-white">Girls Hostel Wing A</h4>
                  <span className="text-[10px] text-gray-400 mt-0.5 block">Warden: Mrs. K. Sunitha</span>
                </div>
                <span className="text-xs font-bold text-secondary-600">50% occupied</span>
              </div>
              <div className="w-full bg-gray-200 dark:bg-gray-800 rounded-full h-3">
                <div className="bg-secondary-600 h-3 rounded-full" style={{ width: '50%' }}></div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Audit Logs Widget */}
        <Card className="h-full flex flex-col">
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><MdAssignment className="text-primary-500 w-5 h-5" /> Audit Activity Logs</CardTitle>
            <CardDescription>Live track of warden actions and logs</CardDescription>
          </CardHeader>
          <CardContent className="flex-1 space-y-4">
            {systemLogs.map((log) => (
              <div key={log.id} className="p-3 rounded-xl border border-gray-150/50 dark:border-gray-850/50 bg-white/40 dark:bg-gray-900/20 text-xs">
                <p className="text-[11px] text-gray-650 dark:text-gray-350 leading-relaxed font-light">{log.action}</p>
                <div className="flex justify-between items-center text-[10px] text-gray-400 mt-2">
                  <span>By {log.user}</span>
                  <span>{log.time}</span>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </motion.div>
  )
}
