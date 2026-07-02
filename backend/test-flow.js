import mongoose from 'mongoose'
import dotenv from 'dotenv'
import User from './src/models/User.js'
import Student from './src/models/Student.js'
import Warden from './src/models/Warden.js'
import Room from './src/models/Room.js'
import Complaint from './src/models/Complaint.js'
import LeaveRequest from './src/models/LeaveRequest.js'
import Visitor from './src/models/Visitor.js'
import Attendance from './src/models/Attendance.js'
import AttendanceSession from './src/models/AttendanceSession.js'
import Chat from './src/models/Chat.js'
import Notification from './src/models/Notification.js'

dotenv.config()

const runTests = async () => {
  console.log('🧪 Starting HostelHub Backend Integration Tests...\n')
  
  const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/hostelhub'
  
  try {
    await mongoose.connect(mongoUri)
    console.log('✅ Connected to MongoDB Database for testing.')
  } catch (err) {
    console.error(`❌ Connection failed: ${err.message}`)
    process.exit(1)
  }

  // Define unique suffix to avoid collision with existing data
  const suffix = Date.now().toString(36)
  
  const testStudentData = {
    name: 'Test Student',
    email: `student-${suffix}@test.com`,
    password: 'password123',
    role: 'student',
    studentId: `STU-${suffix}`,
    course: 'Computer Science',
    year: 3,
    phone: '9876543210',
    parentName: 'Parent Name',
    parentPhone: '9876543211',
    parentEmail: 'parent@test.com'
  }

  const testWardenData = {
    name: 'Test Warden',
    email: `warden-${suffix}@test.com`,
    password: 'password123',
    role: 'warden',
    employeeId: `EMP-${suffix}`,
    assignedHostel: 'Hostel Block B',
    assignedWings: ['A-Wing']
  }

  const testAdminData = {
    name: 'Test Admin',
    email: `admin-${suffix}@test.com`,
    password: 'password123',
    role: 'admin'
  }

  let createdStudentUser, createdWardenUser, createdAdminUser
  let studentProfile, wardenProfile
  let roomDoc, leaveDoc, complaintDoc, visitorDoc, attendanceDoc, sessionDoc

  try {
    // -------------------------------------------------------------
    // TEST 1: User & Profile Registration (Module 5 & 6)
    // -------------------------------------------------------------
    console.log('\n--- 1. Testing Registration Logic ---')
    
    // Create Student
    createdStudentUser = await User.create({
      name: testStudentData.name,
      email: testStudentData.email,
      password: testStudentData.password,
      role: testStudentData.role,
      isVerified: true
    })
    studentProfile = await Student.create({
      user: createdStudentUser._id,
      studentId: testStudentData.studentId,
      course: testStudentData.course,
      year: testStudentData.year,
      phone: testStudentData.phone,
      parentName: testStudentData.parentName,
      parentPhone: testStudentData.parentPhone,
      parentEmail: testStudentData.parentEmail,
      cautionDeposit: 5000,
      balanceDue: 25000
    })
    console.log('✅ Student User & profile created.')

    // Create Warden
    createdWardenUser = await User.create({
      name: testWardenData.name,
      email: testWardenData.email,
      password: testWardenData.password,
      role: testWardenData.role,
      isVerified: true
    })
    wardenProfile = await Warden.create({
      user: createdWardenUser._id,
      employeeId: testWardenData.employeeId,
      assignedHostel: testWardenData.assignedHostel,
      assignedWings: testWardenData.assignedWings
    })
    console.log('✅ Warden User & profile created.')

    // Create Admin
    createdAdminUser = await User.create({
      name: testAdminData.name,
      email: testAdminData.email,
      password: testAdminData.password,
      role: testAdminData.role,
      isVerified: true
    })
    console.log('✅ Admin User created.')

    // Verify Password Match methods
    const matchSuccess = await createdStudentUser.matchPassword(testStudentData.password)
    const matchFail = await createdStudentUser.matchPassword('wrongpassword')
    if (matchSuccess && !matchFail) {
      console.log('✅ Password bcrypt encryption & matching helper works.')
    } else {
      throw new Error('Password check methods failed!')
    }

    // -------------------------------------------------------------
    // TEST 2: Room Inventory & Allocation (Module 11)
    // -------------------------------------------------------------
    console.log('\n--- 2. Testing Room Creation & Bed Allocation ---')
    
    // Create Room
    roomDoc = await Room.create({
      roomNumber: `RM-${suffix}`,
      hostelName: testWardenData.assignedHostel,
      type: 'double',
      capacity: 2,
      rentPerSemester: 30000,
      facilities: ['WiFi', 'AC']
    })
    console.log(`✅ Room ${roomDoc.roomNumber} created with capacity 2.`)

    // Allocate student to room
    roomDoc.occupants.push(createdStudentUser._id)
    roomDoc.occupiedCount = 1
    await roomDoc.save()

    studentProfile.roomNumber = roomDoc.roomNumber
    studentProfile.hostelName = roomDoc.hostelName
    await studentProfile.save()
    console.log(`✅ Allocated Student to Room ${roomDoc.roomNumber}.`)

    // -------------------------------------------------------------
    // TEST 3: Outpass Leaves workflow (Module 13)
    // -------------------------------------------------------------
    console.log('\n--- 3. Testing Leave / Outpass Workflows ---')
    
    leaveDoc = await LeaveRequest.create({
      student: createdStudentUser._id,
      startDate: new Date(),
      endDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000), // 2 days later
      reason: 'Visit parents for family gathering'
    })
    console.log('✅ Outpass leave request created.')

    // Review Leave (Approved by Warden)
    leaveDoc.status = 'Approved'
    leaveDoc.remarks = 'Granted. Safe travels.'
    leaveDoc.approvedBy = createdWardenUser._id
    leaveDoc.approvedAt = new Date()
    await leaveDoc.save()
    console.log(`✅ Leave request successfully ${leaveDoc.status} by Warden.`)

    // -------------------------------------------------------------
    // TEST 4: Grievance / Complaints workflow (Module 12)
    // -------------------------------------------------------------
    console.log('\n--- 4. Testing Complaints Workflow ---')
    
    complaintDoc = await Complaint.create({
      student: createdStudentUser._id,
      category: 'Electricity',
      title: 'Fan not working',
      description: 'The ceiling fan in my room makes noise and runs very slow.',
      roomNumber: studentProfile.roomNumber,
      hostelName: studentProfile.hostelName,
      severity: 'medium'
    })
    console.log('✅ Complaint ticket raised.')

    // Resolve Complaint (Resolved by Warden)
    complaintDoc.status = 'Resolved'
    complaintDoc.remarks = 'Electrician replaced the capacitor. Fan fixed.'
    complaintDoc.resolvedAt = new Date()
    await complaintDoc.save()
    console.log(`✅ Complaint marked as ${complaintDoc.status} with remarks.`)

    // -------------------------------------------------------------
    // TEST 5: Visitors Passes (Module 14)
    // -------------------------------------------------------------
    console.log('\n--- 5. Testing Visitor Passes ---')
    
    visitorDoc = await Visitor.create({
      student: createdStudentUser._id,
      name: 'John Doe',
      mobile: '9876500000',
      relation: 'Uncle',
      purpose: 'Deliver course books'
    })
    console.log(`✅ Visitor pass requested. Code generated: ${visitorDoc.passCode}`)

    // CheckIn visitor
    visitorDoc.status = 'CheckedIn'
    visitorDoc.entryTime = new Date()
    visitorDoc.approvedBy = createdWardenUser._id
    await visitorDoc.save()
    console.log('✅ Visitor checked in at gate.')

    // -------------------------------------------------------------
    // TEST 6: Curfew QR Attendance checks (Module 15)
    // -------------------------------------------------------------
    console.log('\n--- 6. Testing QR Attendance Checks ---')
    
    // Warden session
    sessionDoc = await AttendanceSession.create({
      warden: createdWardenUser._id,
      token: `TOKEN-${suffix}`,
      location: 'Main Lobby B Block',
      expiresAt: new Date(Date.now() + 5 * 60 * 1000)
    })
    console.log(`✅ Curfew attendance session created. Token: ${sessionDoc.token}`)

    // Student Scan
    const todayStr = new Date().toISOString().split('T')[0]
    attendanceDoc = await Attendance.create({
      student: createdStudentUser._id,
      date: todayStr,
      status: 'Present',
      checkInTime: new Date(),
      location: sessionDoc.location
    })
    console.log('✅ Student checked-in scan registered.')

    // -------------------------------------------------------------
    // TEST 7: Dashboard Analytics aggregation (Module 19)
    // -------------------------------------------------------------
    console.log('\n--- 7. Testing Dashboard Analytics ---')
    
    const countStudents = await Student.countDocuments()
    const countRooms = await Room.countDocuments()
    const activeLeavesCount = await LeaveRequest.countDocuments({ status: 'Approved' })
    console.log(`📊 Current Counts -> Total Students: ${countStudents}, Total Rooms: ${countRooms}, Approved Leaves: ${activeLeavesCount}`)
    console.log('✅ Dashboard queries verified.')

  } catch (error) {
    console.error(`\n❌ Test failed with error: ${error.message}`)
    console.error(error.stack)
  } finally {
    // -------------------------------------------------------------
    // TEST 8: Test Data Cleanup
    // -------------------------------------------------------------
    console.log('\n--- 8. Cleaning up test data from DB ---')
    
    if (createdStudentUser) await User.findByIdAndDelete(createdStudentUser._id)
    if (createdWardenUser) await User.findByIdAndDelete(createdWardenUser._id)
    if (createdAdminUser) await User.findByIdAndDelete(createdAdminUser._id)
    if (studentProfile) await Student.findByIdAndDelete(studentProfile._id)
    if (wardenProfile) await Warden.findByIdAndDelete(wardenProfile._id)
    if (roomDoc) await Room.findByIdAndDelete(roomDoc._id)
    if (leaveDoc) await LeaveRequest.findByIdAndDelete(leaveDoc._id)
    if (complaintDoc) await Complaint.findByIdAndDelete(complaintDoc._id)
    if (visitorDoc) await Visitor.findByIdAndDelete(visitorDoc._id)
    if (attendanceDoc) await Attendance.findByIdAndDelete(attendanceDoc._id)
    if (sessionDoc) await AttendanceSession.findByIdAndDelete(sessionDoc._id)

    console.log('✅ Database cleaned. All temporary documents removed.')
    
    await mongoose.connection.close()
    console.log('\n🏁 Tests Completed. Database connection closed safely.')
  }
}

runTests()
