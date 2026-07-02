import Complaint from '../models/Complaint.js'
import Student from '../models/Student.js'
import CustomError from '../utils/customError.js'
import asyncHandler from '../utils/asyncHandler.js'
import { uploadToCloudinary } from '../utils/cloudinaryUpload.js'
import { createNotification } from '../services/notificationService.js'

// @desc    Get all complaints in system
// @route   GET /api/v1/complaints
// @access  Private (Warden/Admin)
export const getAllComplaints = asyncHandler(async (req, res, next) => {
  const { status, category, severity, hostelName } = req.query
  const filterObj = {}

  if (status) filterObj.status = status
  if (category) filterObj.category = category
  if (severity) filterObj.severity = severity
  if (hostelName) filterObj.hostelName = hostelName

  const complaints = await Complaint.find(filterObj)
    .populate('student', 'name email avatar')
    .sort('-createdAt')

  res.status(200).json({
    success: true,
    count: complaints.length,
    data: complaints
  })
})

// @desc    Get current student's raised complaints
// @route   GET /api/v1/complaints/my
// @access  Private/Student
export const getMyComplaints = asyncHandler(async (req, res, next) => {
  const complaints = await Complaint.find({ student: req.user._id })
    .populate('student', 'name email avatar')
    .sort('-createdAt')

  res.status(200).json({
    success: true,
    count: complaints.length,
    data: complaints
  })
})

// @desc    Get single complaint details
// @route   GET /api/v1/complaints/:id
// @access  Private
export const getComplaintDetails = asyncHandler(async (req, res, next) => {
  const complaint = await Complaint.findById(req.params.id)
    .populate('student', 'name email avatar')

  if (!complaint) {
    return next(new CustomError('Complaint not found', 404))
  }

  // Student can only view their own complaints
  if (req.user.role === 'student' && complaint.student._id.toString() !== req.user._id.toString()) {
    return next(new CustomError('Unauthorized access to this complaint file', 403))
  }

  res.status(200).json({
    success: true,
    data: complaint
  })
})

// @desc    Raise a new complaint
// @route   POST /api/v1/complaints
// @access  Private/Student
export const raiseComplaint = asyncHandler(async (req, res, next) => {
  const { category, title, description, severity } = req.body

  const student = await Student.findOne({ user: req.user._id })
  if (!student || !student.roomNumber) {
    return next(new CustomError('You must be allocated to a room before raising grievances', 400))
  }

  // Check for uploaded file
  let imageUrl = undefined
  if (req.file) {
    imageUrl = await uploadToCloudinary(req.file.path, 'complaints')
  }

  const complaint = await Complaint.create({
    student: req.user._id,
    category,
    title,
    description,
    roomNumber: student.roomNumber,
    hostelName: student.hostelName,
    severity: severity || 'medium',
    imageUrl
  })

  res.status(201).json({
    success: true,
    message: 'Complaint raised successfully',
    data: complaint
  })
})

// @desc    Resolve / Update status of complaint
// @route   PUT /api/v1/complaints/:id/resolve
// @access  Private (Warden/Admin)
export const resolveComplaint = asyncHandler(async (req, res, next) => {
  const { remarks, status } = req.body

  const complaint = await Complaint.findById(req.params.id)
  if (!complaint) {
    return next(new CustomError('Complaint record not found', 404))
  }

  complaint.remarks = remarks
  complaint.status = status || 'Resolved'
  
  if (complaint.status === 'Resolved' || complaint.status === 'Closed') {
    complaint.resolvedAt = Date.now()
  }

  await complaint.save()

  // Dispatch complaint status update notification
  await createNotification(
    complaint.student,
    'Complaint Status Update',
    `Your complaint regarding ${complaint.category} ("${complaint.title}") is now ${complaint.status}.`,
    'ComplaintUpdate',
    complaint._id
  )

  res.status(200).json({
    success: true,
    message: `Complaint marked as ${complaint.status}`,
    data: complaint
  })
})
