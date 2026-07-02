import Visitor from '../models/Visitor.js'
import CustomError from '../utils/customError.js'
import asyncHandler from '../utils/asyncHandler.js'
import { createNotification } from '../services/notificationService.js'

// @desc    Get all visitor requests
// @route   GET /api/v1/visitors
// @access  Private (Warden/Admin)
export const getAllVisitors = asyncHandler(async (req, res, next) => {
  const { status } = req.query
  const queryObj = {}

  if (status) {
    queryObj.status = status
  }

  const visitors = await Visitor.find(queryObj)
    .populate('student', 'name email avatar')
    .sort('-createdAt')

  res.status(200).json({
    success: true,
    count: visitors.length,
    data: visitors
  })
})

// @desc    Get current student's visitor requests
// @route   GET /api/v1/visitors/my
// @access  Private/Student
export const getMyVisitors = asyncHandler(async (req, res, next) => {
  const visitors = await Visitor.find({ student: req.user._id })
    .sort('-createdAt')

  res.status(200).json({
    success: true,
    count: visitors.length,
    data: visitors
  })
})

// @desc    Get details of a single visitor pass
// @route   GET /api/v1/visitors/:id
// @access  Private
export const getVisitorDetails = asyncHandler(async (req, res, next) => {
  const visitor = await Visitor.findById(req.params.id)
    .populate('student', 'name email avatar')

  if (!visitor) {
    return next(new CustomError('Visitor request not found', 404))
  }

  // Student can only view their own requests
  if (req.user.role === 'student' && visitor.student._id.toString() !== req.user._id.toString()) {
    return next(new CustomError('Unauthorized access to this visitor pass', 403))
  }

  res.status(200).json({
    success: true,
    data: visitor
  })
})

// @desc    Request a visitor pass
// @route   POST /api/v1/visitors
// @access  Private/Student
export const requestVisitor = asyncHandler(async (req, res, next) => {
  const { name, mobile, relation, purpose } = req.body

  const visitor = await Visitor.create({
    student: req.user._id,
    name,
    mobile,
    relation,
    purpose
  })

  res.status(201).json({
    success: true,
    message: 'Visitor request submitted. Passcode generated.',
    data: visitor
  })
})

// @desc    Update visitor check-in status (Approve, CheckIn, CheckOut)
// @route   PUT /api/v1/visitors/:id/status
// @access  Private (Warden/Admin)
export const updateVisitorStatus = asyncHandler(async (req, res, next) => {
  const { status, remarks } = req.body

  const visitor = await Visitor.findById(req.params.id)
  if (!visitor) {
    return next(new CustomError('Visitor request not found', 404))
  }

  visitor.status = status
  if (remarks !== undefined) visitor.remarks = remarks

  if (status === 'Approved') {
    visitor.approvedBy = req.user._id
  } else if (status === 'CheckedIn') {
    visitor.entryTime = Date.now()
  } else if (status === 'CheckedOut') {
    visitor.exitTime = Date.now()
  }

  await visitor.save()

  // Dispatch visitor pass status notification
  await createNotification(
    visitor.student,
    'Visitor Pass Status Update',
    `Your visitor pass request for ${visitor.name} has been marked as ${status}.`,
    'VisitorApproval',
    visitor._id
  )

  res.status(200).json({
    success: true,
    message: `Visitor status updated to ${status}`,
    data: visitor
  })
})
