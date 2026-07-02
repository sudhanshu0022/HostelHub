import crypto from 'crypto'
import Attendance from '../models/Attendance.js'
import AttendanceSession from '../models/AttendanceSession.js'
import Student from '../models/Student.js'
import CustomError from '../utils/customError.js'
import asyncHandler from '../utils/asyncHandler.js'

// Helper to format date as YYYY-MM-DD in local time
const getLocalDateString = (date = new Date()) => {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

// @desc    Warden generates a new QR code attendance session
// @route   POST /api/v1/attendance/session
// @access  Private (Warden/Admin)
export const createAttendanceSession = asyncHandler(async (req, res, next) => {
  const { location, expiresInMinutes = 5 } = req.body

  // Generate random token string
  const token = crypto.randomBytes(32).toString('hex')
  const expiresAt = new Date(Date.now() + expiresInMinutes * 60 * 1000)

  // Inactivate previous active sessions by this warden at this location
  await AttendanceSession.updateMany(
    { warden: req.user._id, location: location || 'Main Entrance Lobby', isActive: true },
    { isActive: false }
  )

  const session = await AttendanceSession.create({
    warden: req.user._id,
    token,
    location: location || 'Main Entrance Lobby',
    expiresAt
  })

  res.status(201).json({
    success: true,
    message: 'Attendance QR session token generated successfully',
    data: {
      sessionId: session._id,
      token: session.token,
      expiresAt: session.expiresAt,
      location: session.location
    }
  })
})

// @desc    Student scans Warden's QR token to check in
// @route   POST /api/v1/attendance/scan
// @access  Private/Student
export const scanQRAttendance = asyncHandler(async (req, res, next) => {
  const { token } = req.body

  // Verify the QR session token exists, is active, and is not expired
  const session = await AttendanceSession.findOne({
    token,
    isActive: true,
    expiresAt: { $gt: new Date() }
  })

  if (!session) {
    return next(new CustomError('Invalid, inactive, or expired QR code token scanned', 400))
  }

  const todayStr = getLocalDateString()

  // Verify student is registered
  const student = await Student.findOne({ user: req.user._id })
  if (!student) {
    return next(new CustomError('Student record not found in system', 404))
  }

  // Check if student has already checked in for today
  const existingAttendance = await Attendance.findOne({
    student: req.user._id,
    date: todayStr
  })

  if (existingAttendance) {
    return res.status(200).json({
      success: true,
      message: 'You have already checked in for today',
      data: existingAttendance
    })
  }

  // Create new attendance record
  const attendance = await Attendance.create({
    student: req.user._id,
    date: todayStr,
    status: 'Present',
    checkInTime: new Date(),
    location: session.location
  })

  res.status(201).json({
    success: true,
    message: 'Check-in attendance recorded successfully!',
    data: attendance
  })
})

// @desc    Get attendance reports
// @route   GET /api/v1/attendance/report
// @access  Private (Warden/Admin)
export const getAttendanceReport = asyncHandler(async (req, res, next) => {
  const { date, studentId, status } = req.query
  const filterObj = {}

  if (date) {
    filterObj.date = date
  } else {
    // Default to today if not provided
    filterObj.date = getLocalDateString()
  }

  if (status) {
    filterObj.status = status
  }

  let attendanceList = []

  if (studentId) {
    const student = await Student.findOne({ studentId })
    if (student) {
      filterObj.student = student.user
    } else {
      return res.status(200).json({ success: true, count: 0, data: [] })
    }
  }

  attendanceList = await Attendance.find(filterObj)
    .populate('student', 'name email avatar')
    .sort('-checkInTime')

  res.status(200).json({
    success: true,
    count: attendanceList.length,
    data: attendanceList
  })
})

// @desc    Get student's check-in history
// @route   GET /api/v1/attendance/my
// @access  Private/Student
export const getMyAttendance = asyncHandler(async (req, res, next) => {
  const attendanceList = await Attendance.find({ student: req.user._id })
    .sort('-checkInTime')

  res.status(200).json({
    success: true,
    count: attendanceList.length,
    data: attendanceList
  })
})

// @desc    Warden manually logs/updates attendance for students
// @route   POST /api/v1/attendance/manual
// @access  Private (Warden/Admin)
export const saveManualAttendance = asyncHandler(async (req, res, next) => {
  const { date, records } = req.body

  if (!date || !records || !Array.isArray(records)) {
    return next(new CustomError('Invalid request body. Date and records are required.', 400))
  }

  const results = []

  for (const record of records) {
    const { studentId, status } = record
    
    const student = await Student.findOne({ studentId }).populate('user')
    if (!student) continue

    const attendance = await Attendance.findOneAndUpdate(
      { student: student.user._id, date },
      {
        student: student.user._id,
        date,
        status: status.charAt(0).toUpperCase() + status.slice(1).toLowerCase(), // present -> Present
        checkInTime: new Date()
      },
      { upsert: true, new: true }
    )
    results.push(attendance)
  }

  res.status(200).json({
    success: true,
    message: 'Attendance logs updated successfully',
    data: results
  })
})
