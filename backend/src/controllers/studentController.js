import Student from '../models/Student.js'
import User from '../models/User.js'
import CustomError from '../utils/customError.js'
import asyncHandler from '../utils/asyncHandler.js'

// @desc    Get current student profile
// @route   GET /api/v1/student/profile
// @access  Private/Student
export const getStudentProfile = asyncHandler(async (req, res, next) => {
  const student = await Student.findOne({ user: req.user._id }).populate('user', '-password')

  if (!student) {
    return next(new CustomError('Student profile record not found', 404))
  }

  res.status(200).json({
    success: true,
    data: student
  })
})

// @desc    Update student profile details
// @route   PUT /api/v1/student/profile
// @access  Private/Student
export const updateStudentProfile = asyncHandler(async (req, res, next) => {
  const { phone, parentPhone, parentEmail } = req.body

  const student = await Student.findOne({ user: req.user._id })
  if (!student) {
    return next(new CustomError('Student profile record not found', 404))
  }

  // Update allowed fields
  if (phone !== undefined) student.phone = phone
  if (parentPhone !== undefined) student.parentPhone = parentPhone
  if (parentEmail !== undefined) student.parentEmail = parentEmail

  await student.save()

  // Find updated profile with populated User details
  const updatedStudent = await Student.findOne({ user: req.user._id }).populate('user', '-password')

  res.status(200).json({
    success: true,
    message: 'Profile details updated successfully',
    data: updatedStudent
  })
})

// @desc    Get all students
// @route   GET /api/v1/student
// @access  Private (Warden/Admin)
export const getAllStudents = asyncHandler(async (req, res, next) => {
  const students = await Student.find().populate('user', 'name email avatar role')
  res.status(200).json({
    success: true,
    count: students.length,
    data: students
  })
})

// @desc    Update student details (e.g. balance due)
// @route   PUT /api/v1/student/:id
// @access  Private/Admin
export const updateStudent = asyncHandler(async (req, res, next) => {
  const { balanceDue } = req.body

  const student = await Student.findById(req.params.id)
  if (!student) {
    return next(new CustomError('Student record not found', 404))
  }

  if (balanceDue !== undefined) {
    student.balanceDue = Number(balanceDue)
  }

  await student.save()

  res.status(200).json({
    success: true,
    message: 'Student record updated successfully',
    data: student
  })
})
