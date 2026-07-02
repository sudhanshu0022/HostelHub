import User from '../models/User.js'
import Student from '../models/Student.js'
import Warden from '../models/Warden.js'
import Room from '../models/Room.js'
import Complaint from '../models/Complaint.js'
import LeaveRequest from '../models/LeaveRequest.js'
import Visitor from '../models/Visitor.js'
import Attendance from '../models/Attendance.js'
import CustomError from '../utils/customError.js'
import asyncHandler from '../utils/asyncHandler.js'

// @desc    Get dashboard analytics for Administrators
// @route   GET /api/v1/analytics/admin
// @access  Private/Admin
export const getAdminAnalytics = asyncHandler(async (req, res, next) => {
  // 1. User & Roster Counts
  const totalStudents = await Student.countDocuments()
  const totalWardens = await Warden.countDocuments()
  const totalAdmins = await User.countDocuments({ role: 'admin' })

  // 2. Room & Bed Occupancy
  const roomStats = await Room.aggregate([
    {
      $group: {
        _id: null,
        totalRooms: { $sum: 1 },
        totalCapacity: { $sum: '$capacity' },
        totalOccupants: { $sum: '$occupiedCount' }
      }
    }
  ])

  const totalRooms = roomStats[0]?.totalRooms || 0
  const totalBeds = roomStats[0]?.totalCapacity || 0
  const occupiedBeds = roomStats[0]?.totalOccupants || 0
  const vacantBeds = Math.max(0, totalBeds - occupiedBeds)

  // 3. Complaint Categories Summary
  const complaintsStats = await Complaint.aggregate([
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 }
      }
    }
  ])

  // 4. Leave Outpass Summary
  const totalOutpasses = await LeaveRequest.countDocuments()
  const activeLeaves = await LeaveRequest.countDocuments({ status: 'Approved', endDate: { $gte: new Date() } })

  // 5. Fee Collection Summary
  const feeStats = await Student.aggregate([
    {
      $group: {
        _id: null,
        totalCautionDeposit: { $sum: '$cautionDeposit' },
        totalDuesOutstanding: { $sum: '$balanceDue' }
      }
    }
  ])

  const cautionCollected = feeStats[0]?.totalCautionDeposit || 0
  const duesOutstanding = feeStats[0]?.totalDuesOutstanding || 0

  res.status(200).json({
    success: true,
    data: {
      users: {
        students: totalStudents,
        wardens: totalWardens,
        admins: totalAdmins
      },
      occupancy: {
        rooms: totalRooms,
        beds: totalBeds,
        occupied: occupiedBeds,
        vacant: vacantBeds
      },
      complaints: complaintsStats,
      leaves: {
        total: totalOutpasses,
        active: activeLeaves
      },
      billing: {
        cautionCollected,
        duesOutstanding
      }
    }
  })
})

// @desc    Get dashboard analytics for Wardens
// @route   GET /api/v1/analytics/warden
// @access  Private/Warden
export const getWardenAnalytics = asyncHandler(async (req, res, next) => {
  const warden = await Warden.findOne({ user: req.user._id })
  if (!warden) {
    return next(new CustomError('Warden registry details not found', 404))
  }

  const assignedHostel = warden.assignedHostel

  // 1. Hostel Specific Room Occupancy
  const roomStats = await Room.aggregate([
    { $match: { hostelName: assignedHostel } },
    {
      $group: {
        _id: null,
        totalRooms: { $sum: 1 },
        totalCapacity: { $sum: '$capacity' },
        totalOccupants: { $sum: '$occupiedCount' }
      }
    }
  ])

  const hostelRooms = roomStats[0]?.totalRooms || 0
  const hostelBeds = roomStats[0]?.totalCapacity || 0
  const hostelOccupied = roomStats[0]?.totalOccupants || 0
  const hostelVacant = Math.max(0, hostelBeds - hostelOccupied)

  // 2. Pending Actions (Complaints, Outpasses)
  const pendingLeaves = await LeaveRequest.countDocuments({ status: 'Pending' })
  
  const unresolvedComplaints = await Complaint.countDocuments({
    hostelName: assignedHostel,
    status: { $in: ['Pending', 'Assigned', 'In Progress'] }
  })

  // 3. Visitors Today
  const activeVisitors = await Visitor.countDocuments({
    status: 'CheckedIn'
  })

  // 4. Curfew Attendance Today (YYYY-MM-DD format helper)
  const today = new Date()
  const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`
  
  const presentCount = await Attendance.countDocuments({ date: todayStr, status: 'Present' })
  const lateCount = await Attendance.countDocuments({ date: todayStr, status: 'Late' })

  res.status(200).json({
    success: true,
    data: {
      hostelName: assignedHostel,
      occupancy: {
        rooms: hostelRooms,
        beds: hostelBeds,
        occupied: hostelOccupied,
        vacant: hostelVacant
      },
      pendingActions: {
        unresolvedComplaints,
        pendingLeaves
      },
      visitors: {
        activeToday: activeVisitors
      },
      attendanceToday: {
        present: presentCount,
        late: lateCount
      }
    }
  })
})

// @desc    Get dashboard analytics for Students
// @route   GET /api/v1/analytics/student
// @access  Private/Student
export const getStudentAnalytics = asyncHandler(async (req, res, next) => {
  const student = await Student.findOne({ user: req.user._id })
  if (!student) {
    return next(new CustomError('Student registry details not found', 404))
  }

  // 1. Personal complaints raised count
  const totalComplaints = await Complaint.countDocuments({ student: req.user._id })
  const pendingComplaints = await Complaint.countDocuments({
    student: req.user._id,
    status: { $in: ['Pending', 'Assigned', 'In Progress'] }
  })

  // 2. Outpass Leaves count
  const approvedLeaves = await LeaveRequest.countDocuments({ student: req.user._id, status: 'Approved' })
  const pendingLeaves = await LeaveRequest.countDocuments({ student: req.user._id, status: 'Pending' })

  // 3. Curfew Attendance Rate
  const totalDaysAttendance = await Attendance.countDocuments({ student: req.user._id })
  const presentDays = await Attendance.countDocuments({ student: req.user._id, status: { $in: ['Present', 'Late'] } })
  const attendanceRate = totalDaysAttendance > 0 ? Math.round((presentDays / totalDaysAttendance) * 100) : 100

  res.status(200).json({
    success: true,
    data: {
      roomNumber: student.roomNumber || 'Not Allocated Yet',
      hostelName: student.hostelName || 'Not Assigned Yet',
      finance: {
        cautionDeposit: student.cautionDeposit,
        outstandingBalance: student.balanceDue
      },
      complaints: {
        total: totalComplaints,
        pending: pendingComplaints,
        resolved: totalComplaints - pendingComplaints
      },
      leaves: {
        approved: approvedLeaves,
        pending: pendingLeaves
      },
      attendance: {
        totalCheckins: totalDaysAttendance,
        presentRate: attendanceRate
      }
    }
  })
})
