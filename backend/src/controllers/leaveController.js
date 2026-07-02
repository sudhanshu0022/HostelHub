import LeaveRequest from '../models/LeaveRequest.js'
import CustomError from '../utils/customError.js'
import asyncHandler from '../utils/asyncHandler.js'
import { createNotification } from '../services/notificationService.js'

// @desc    Get all leave outpass requests
// @route   GET /api/v1/leaves
// @access  Private (Warden/Admin)
export const getAllLeaveRequests = asyncHandler(async (req, res, next) => {
  const { status } = req.query
  const filterObj = {}

  if (status) {
    filterObj.status = status
  }

  const leaves = await LeaveRequest.find(filterObj)
    .populate('student', 'name email avatar')
    .populate('approvedBy', 'name email')
    .sort('-createdAt')

  res.status(200).json({
    success: true,
    count: leaves.length,
    data: leaves
  })
})

// @desc    Get current student's leave requests
// @route   GET /api/v1/leaves/my
// @access  Private/Student
export const getMyLeaveRequests = asyncHandler(async (req, res, next) => {
  const leaves = await LeaveRequest.find({ student: req.user._id })
    .populate('approvedBy', 'name email')
    .sort('-createdAt')

  res.status(200).json({
    success: true,
    count: leaves.length,
    data: leaves
  })
})

// @desc    Get details of a single leave request
// @route   GET /api/v1/leaves/:id
// @access  Private
export const getLeaveRequestDetails = asyncHandler(async (req, res, next) => {
  const leave = await LeaveRequest.findById(req.params.id)
    .populate('student', 'name email avatar')
    .populate('approvedBy', 'name email')

  if (!leave) {
    return next(new CustomError('Leave request not found', 404))
  }

  // Student can only see their own request
  if (req.user.role === 'student' && leave.student._id.toString() !== req.user._id.toString()) {
    return next(new CustomError('Unauthorized access to this leave record', 403))
  }

  res.status(200).json({
    success: true,
    data: leave
  })
})

// @desc    Apply for a leave / outpass
// @route   POST /api/v1/leaves
// @access  Private/Student
export const applyLeave = asyncHandler(async (req, res, next) => {
  const { startDate, endDate, reason } = req.body

  const start = new Date(startDate)
  const end = new Date(endDate)
  
  if (start < new Date().setHours(0,0,0,0)) {
    return next(new CustomError('Start date cannot be in the past', 400))
  }

  const leave = await LeaveRequest.create({
    student: req.user._id,
    startDate: start,
    endDate: end,
    reason
  })

  res.status(201).json({
    success: true,
    message: 'Leave application submitted successfully',
    data: leave
  })
})

// @desc    Approve / Reject leave request
// @route   PUT /api/v1/leaves/:id/review
// @access  Private (Warden/Admin)
export const reviewLeaveRequest = asyncHandler(async (req, res, next) => {
  const { status, remarks } = req.body

  const leave = await LeaveRequest.findById(req.params.id)
  if (!leave) {
    return next(new CustomError('Leave request not found', 404))
  }

  if (leave.status !== 'Pending') {
    return next(new CustomError('This leave request has already been reviewed', 400))
  }

  leave.status = status
  leave.remarks = remarks || ''
  leave.approvedBy = req.user._id
  leave.approvedAt = Date.now()

  await leave.save()

  // Dispatch leave status notification
  await createNotification(
    leave.student,
    'Leave Request Update',
    `Your outpass request starting ${new Date(leave.startDate).toLocaleDateString()} has been ${status}.`,
    'LeaveApproval',
    leave._id
  )

  res.status(200).json({
    success: true,
    message: `Leave request marked as ${status}`,
    data: leave
  })
})
