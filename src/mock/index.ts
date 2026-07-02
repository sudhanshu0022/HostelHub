export interface MockStudent {
  id: string
  name: string
  email: string
  phone: string
  roomNumber: string
  hostelName: string
  course: string
  year: number
  status: 'active' | 'suspended' | 'graduated'
  parentName: string
  parentPhone: string
  avatar: string
  balanceDue: number
}

export interface MockRoom {
  id: string
  roomNumber: string
  hostelName: string
  type: 'single' | 'double' | 'triple' | 'quadruple'
  capacity: number
  occupiedCount: number
  rentPerSemester: number
  status: 'available' | 'full' | 'maintenance'
  facilities: string[]
  occupants: { name: string; email: string; id: string }[]
}

export interface MockComplaint {
  id: string
  studentId: string
  studentName: string
  roomNumber: string
  category: 'electrical' | 'plumbing' | 'wifi' | 'cleaning' | 'other'
  title: string
  description: string
  status: 'pending' | 'in_progress' | 'resolved'
  severity: 'low' | 'medium' | 'high'
  createdAt: string
  resolvedAt?: string
}

export interface MockLeave {
  id: string
  studentId: string
  studentName: string
  roomNumber: string
  startDate: string
  endDate: string
  reason: string
  status: 'pending' | 'approved' | 'rejected'
  parentApproval: 'pending' | 'verified'
  createdAt: string
}

export interface MockVisitor {
  id: string
  studentId: string
  studentName: string
  roomNumber: string
  visitorName: string
  relation: string
  purpose: string
  visitDate: string
  status: 'pending' | 'approved' | 'rejected'
  inTime?: string
  outTime?: string
}

export interface MockNotice {
  id: string
  title: string
  content: string
  date: string
  author: string
  role: string
  important: boolean
}

export interface MockPayment {
  id: string
  studentId: string
  studentName: string
  amount: number
  category: 'hostel_rent' | 'mess_fee' | 'caution_deposit' | 'fine'
  status: 'paid' | 'pending' | 'failed'
  paymentDate?: string
  invoiceNumber: string
  dueDate: string
}

// ---------------- MOCK DATA STORAGE ----------------

export const mockStudents: MockStudent[] = [
  {
    id: 'STD12345',
    name: 'Aarav Sharma',
    email: 'aarav.sharma@hostelhub.com',
    phone: '+91 98765 43210',
    roomNumber: 'B-302',
    hostelName: 'Boys Hostel Wing B',
    course: 'B.Tech Computer Science',
    year: 3,
    status: 'active',
    parentName: 'Sanjay Sharma',
    parentPhone: '+91 98111 22233',
    avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150',
    balanceDue: 12500,
  },
  {
    id: 'STD12346',
    name: 'Rohit Verma',
    email: 'rohit.verma@hostelhub.com',
    phone: '+91 98765 00001',
    roomNumber: 'B-302',
    hostelName: 'Boys Hostel Wing B',
    course: 'B.Tech Information Technology',
    year: 3,
    status: 'active',
    parentName: 'Mahendra Verma',
    parentPhone: '+91 98333 44455',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
    balanceDue: 0,
  },
  {
    id: 'STD12347',
    name: 'Ananya Goel',
    email: 'ananya.goel@hostelhub.com',
    phone: '+91 98765 00002',
    roomNumber: 'G-101',
    hostelName: 'Girls Hostel Wing A',
    course: 'B.Arch Architecture',
    year: 2,
    status: 'active',
    parentName: 'Alok Goel',
    parentPhone: '+91 98555 66677',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150',
    balanceDue: 8500,
  },
  {
    id: 'STD12348',
    name: 'Sneha Rao',
    email: 'sneha.rao@hostelhub.com',
    phone: '+91 98765 00003',
    roomNumber: 'G-102',
    hostelName: 'Girls Hostel Wing A',
    course: 'M.B.A Finance',
    year: 1,
    status: 'active',
    parentName: 'K. Raghav Rao',
    parentPhone: '+91 98777 88899',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
    balanceDue: 22000,
  },
]

export const mockRooms: MockRoom[] = [
  {
    id: 'RM-B302',
    roomNumber: 'B-302',
    hostelName: 'Boys Hostel Wing B',
    type: 'double',
    capacity: 2,
    occupiedCount: 2,
    rentPerSemester: 45000,
    status: 'full',
    facilities: ['AC', 'Attached Washroom', 'Wi-Fi Router', 'Balcony'],
    occupants: [
      { id: 'STD12345', name: 'Aarav Sharma', email: 'aarav.sharma@hostelhub.com' },
      { id: 'STD12346', name: 'Rohit Verma', email: 'rohit.verma@hostelhub.com' }
    ]
  },
  {
    id: 'RM-G101',
    roomNumber: 'G-101',
    hostelName: 'Girls Hostel Wing A',
    type: 'double',
    capacity: 2,
    occupiedCount: 1,
    rentPerSemester: 45000,
    status: 'available',
    facilities: ['AC', 'Attached Washroom', 'Wi-Fi Router'],
    occupants: [
      { id: 'STD12347', name: 'Ananya Goel', email: 'ananya.goel@hostelhub.com' }
    ]
  },
  {
    id: 'RM-B101',
    roomNumber: 'B-101',
    hostelName: 'Boys Hostel Wing B',
    type: 'triple',
    capacity: 3,
    occupiedCount: 0,
    rentPerSemester: 35000,
    status: 'available',
    facilities: ['Wi-Fi Router', 'Balcony'],
    occupants: []
  },
  {
    id: 'RM-B102',
    roomNumber: 'B-102',
    hostelName: 'Boys Hostel Wing B',
    type: 'double',
    capacity: 2,
    occupiedCount: 0,
    rentPerSemester: 45000,
    status: 'maintenance',
    facilities: ['AC', 'Wi-Fi Router'],
    occupants: []
  }
]

export const mockComplaints: MockComplaint[] = [
  {
    id: 'CMP-8871',
    studentId: 'STD12345',
    studentName: 'Aarav Sharma',
    roomNumber: 'B-302',
    category: 'wifi',
    title: 'Wi-Fi speed dropping below 1Mbps',
    description: 'Since last night, the Wi-Fi connection in room B-302 is extremely slow and disconnects frequently. Unable to attend online classes.',
    status: 'pending',
    severity: 'medium',
    createdAt: '2026-06-30T10:00:00Z',
  },
  {
    id: 'CMP-8872',
    studentId: 'STD12345',
    studentName: 'Aarav Sharma',
    roomNumber: 'B-302',
    category: 'plumbing',
    title: 'Bathroom tap leak',
    description: 'The sink tap in the washroom is dripping continuously, causing water wastage and noise.',
    status: 'resolved',
    severity: 'low',
    createdAt: '2026-06-28T08:30:00Z',
    resolvedAt: '2026-06-29T14:20:00Z',
  },
  {
    id: 'CMP-8873',
    studentId: 'STD12347',
    studentName: 'Ananya Goel',
    roomNumber: 'G-101',
    category: 'electrical',
    title: 'AC unit not cooling',
    description: 'The AC blows room temperature air even when set to 18 degrees. Needs filters checked or gas recharge.',
    status: 'in_progress',
    severity: 'high',
    createdAt: '2026-06-29T11:00:00Z',
  }
]

export const mockLeaves: MockLeave[] = [
  {
    id: 'LV-0091',
    studentId: 'STD12345',
    studentName: 'Aarav Sharma',
    roomNumber: 'B-302',
    startDate: '2026-07-04',
    endDate: '2026-07-06',
    reason: 'Going home for sister\'s wedding anniversary ceremony.',
    status: 'pending',
    parentApproval: 'pending',
    createdAt: '2026-06-30T09:12:00Z',
  },
  {
    id: 'LV-0092',
    studentId: 'STD12345',
    studentName: 'Aarav Sharma',
    roomNumber: 'B-302',
    startDate: '2026-06-12',
    endDate: '2026-06-15',
    reason: 'Medical checkup and dental extraction in home town.',
    status: 'approved',
    parentApproval: 'verified',
    createdAt: '2026-06-08T14:00:00Z',
  },
  {
    id: 'LV-0093',
    studentId: 'STD12347',
    studentName: 'Ananya Goel',
    roomNumber: 'G-101',
    startDate: '2026-07-01',
    endDate: '2026-07-03',
    reason: 'Weekend trip to relative house in nearby city.',
    status: 'approved',
    parentApproval: 'verified',
    createdAt: '2026-06-28T16:30:00Z',
  }
]

export const mockVisitors: MockVisitor[] = [
  {
    id: 'VST-451',
    studentId: 'STD12345',
    studentName: 'Aarav Sharma',
    roomNumber: 'B-302',
    visitorName: 'Sanjay Sharma',
    relation: 'Father',
    purpose: 'Delivering winter clothing and home cooked food.',
    visitDate: '2026-07-02',
    status: 'approved',
  },
  {
    id: 'VST-452',
    studentId: 'STD12347',
    studentName: 'Ananya Goel',
    roomNumber: 'G-101',
    visitorName: 'Snehal Goel',
    relation: 'Sister',
    purpose: 'Visiting campus for weekend tour and dinner.',
    visitDate: '2026-06-29',
    status: 'approved',
    inTime: '15:30',
    outTime: '18:45',
  },
  {
    id: 'VST-453',
    studentId: 'STD12345',
    studentName: 'Aarav Sharma',
    roomNumber: 'B-302',
    visitorName: 'Piyush Shah',
    relation: 'Friend',
    purpose: 'Exam group study in visitor lounge.',
    visitDate: '2026-07-05',
    status: 'pending',
  }
]

export const mockNotices: MockNotice[] = [
  {
    id: 'NTC-01',
    title: 'Revised Dinner Timings for July',
    content: 'Please note that starting from 1st July 2026, the mess dinner timings will be updated to 7:30 PM - 9:30 PM (formerly 7:00 PM - 9:00 PM). Ensure attendance check-ins accordingly.',
    date: '2026-06-29',
    author: 'Dr. Rajesh Kumar',
    role: 'Chief Warden',
    important: true,
  },
  {
    id: 'NTC-02',
    title: 'Hostel Maintenance Shutdown',
    content: 'Geysers and main solar panels in Wing B will undergo preventive maintenance on Sunday, 5th July. Hot water supply might be disrupted from 9:00 AM to 3:00 PM.',
    date: '2026-06-28',
    author: 'Principal Amit Verma',
    role: 'Admin Director',
    important: false,
  },
  {
    id: 'NTC-03',
    title: 'Independence Day Celebrations Planning',
    content: 'Students willing to participate in cultural events and volunteer committees for Independence Day flag hoisting are requested to submit names to student leaders by 15th July.',
    date: '2026-06-25',
    author: 'Dr. Rajesh Kumar',
    role: 'Chief Warden',
    important: false,
  }
]

export const mockPayments: MockPayment[] = [
  {
    id: 'TXN-9081',
    studentId: 'STD12345',
    studentName: 'Aarav Sharma',
    amount: 45000,
    category: 'hostel_rent',
    status: 'paid',
    paymentDate: '2026-05-15',
    invoiceNumber: 'HUB-2026-9081',
    dueDate: '2026-05-30',
  },
  {
    id: 'TXN-9082',
    studentId: 'STD12345',
    studentName: 'Aarav Sharma',
    amount: 12500,
    category: 'mess_fee',
    status: 'pending',
    invoiceNumber: 'HUB-2026-9082',
    dueDate: '2026-07-10',
  },
  {
    id: 'TXN-9083',
    studentId: 'STD12347',
    studentName: 'Ananya Goel',
    amount: 45000,
    category: 'hostel_rent',
    status: 'paid',
    paymentDate: '2026-05-20',
    invoiceNumber: 'HUB-2026-9083',
    dueDate: '2026-05-30',
  },
  {
    id: 'TXN-9084',
    studentId: 'STD12348',
    studentName: 'Sneha Rao',
    amount: 22000,
    category: 'caution_deposit',
    status: 'pending',
    invoiceNumber: 'HUB-2026-9084',
    dueDate: '2026-07-15',
  }
]

// Today's Mess Menu Mock
export const mockMessMenu = {
  days: {
    monday: { Breakfast: 'Idli, Vada, Sambhar, Coffee', Lunch: 'Dal Tadka, Mix Veg, Roti, Rice, Curd', Snacks: 'Tea, Samosa', Dinner: 'Paneer Masala, Roti, Rice, Kheer' },
    tuesday: { Breakfast: 'Poha, Jalebi, Sprouts, Milk', Lunch: 'Rajma, Aloo Gobhi, Rice, Roti, Salad', Snacks: 'Coffee, Cookies', Dinner: 'Egg Curry / Sev Tamatar, Roti, Rice, Ice Cream' },
    wednesday: { Breakfast: 'Aloo Paratha, Butter, Curd, Tea', Lunch: 'Chole Bhature, Rice, Butter Milk, Salad', Snacks: 'Tea, Onion Pakora', Dinner: 'Kadhai Chicken / Veg Kofta, Roti, Jeera Rice, Gulab Jamun' },
    thursday: { Breakfast: 'Bread Butter, Omelette / Sprouts, Juice', Lunch: 'Kadi Pakora, Jeera Aloo, Roti, Rice, Salad', Snacks: 'Tea, Dhokla', Dinner: 'Mix Dal, Seasonal Veg, Roti, Rice, Curd' },
    friday: { Breakfast: 'Uttapam, Coconut Chutney, Coffee', Lunch: 'Dal Makhani, Bhindi Masala, Roti, Rice, Papad', Snacks: 'Tea, Bread Pakora', Dinner: 'Mutton Curry / Shahi Paneer, Roti, Pulao, Custard' },
    saturday: { Breakfast: 'Puri Sabji, Tea, Fruits', Lunch: 'Veg Biryani, Raita, Salad, Roti', Snacks: 'Tea, Pav Bhaji', Dinner: 'Veg Manchurian, Fried Rice, Noodles, Soup' },
    sunday: { Breakfast: 'Masala Dosa, Sambhar, Coffee', Lunch: 'Dal Fry, Veg Kadhai, Roti, Rice, Ice Cream', Snacks: 'Coffee, Sandwich', Dinner: 'Paneer Tikka Masala, Roti, Pulao, Jalebi' },
  }
}
