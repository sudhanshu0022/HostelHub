import Notice from '../models/Notice.js'
import asyncHandler from '../utils/asyncHandler.js'
import CustomError from '../utils/customError.js'

// @desc    Get all active notice board announcements
// @route   GET /api/v1/notices
// @access  Private
export const getNotices = asyncHandler(async (req, res, next) => {
  const notices = await Notice.find().sort('-createdAt')

  res.status(200).json({
    success: true,
    count: notices.length,
    data: notices
  })
})

// @desc    Publish a new notice
// @route   POST /api/v1/notices
// @access  Private (Warden/Admin)
export const createNotice = asyncHandler(async (req, res, next) => {
  const { title, content, important } = req.body

  if (!title || !content) {
    return next(new CustomError('Please provide notice title and content body', 400))
  }

  const notice = await Notice.create({
    title,
    content,
    important: !!important,
    author: req.user.name || 'Warden Desk',
    role: req.user.role === 'warden' ? 'Chief Warden' : 'Administrator'
  })

  res.status(201).json({
    success: true,
    message: 'Announcement published successfully to dashboard boards',
    data: notice
  })
})

// @desc    Delete a published notice
// @route   DELETE /api/v1/notices/:id
// @access  Private (Warden/Admin)
export const deleteNotice = asyncHandler(async (req, res, next) => {
  const notice = await Notice.findById(req.params.id)

  if (!notice) {
    return next(new CustomError('Notice not found', 404))
  }

  await Notice.findByIdAndDelete(req.params.id)

  res.status(200).json({
    success: true,
    message: 'Notice deleted successfully'
  })
})
