import Notification from '../models/Notification.js'
import CustomError from '../utils/customError.js'
import asyncHandler from '../utils/asyncHandler.js'

// @desc    Get all notifications for logged-in user
// @route   GET /api/v1/notifications
// @access  Private
export const getMyNotifications = asyncHandler(async (req, res, next) => {
  const notifications = await Notification.find({ recipient: req.user._id })
    .sort('-createdAt')

  res.status(200).json({
    success: true,
    count: notifications.length,
    data: notifications
  })
})

// @desc    Mark a notification as read
// @route   PUT /api/v1/notifications/:id/read
// @access  Private
export const markNotificationAsRead = asyncHandler(async (req, res, next) => {
  const notification = await Notification.findById(req.params.id)

  if (!notification) {
    return next(new CustomError('Notification not found', 404))
  }

  // Verify recipient
  if (notification.recipient.toString() !== req.user._id.toString()) {
    return next(new CustomError('Unauthorized access to this notification', 403))
  }

  notification.isRead = true
  await notification.save()

  res.status(200).json({
    success: true,
    message: 'Notification marked as read',
    data: notification
  })
})

// @desc    Mark all notifications as read for current user
// @route   PUT /api/v1/notifications/read-all
// @access  Private
export const markAllNotificationsAsRead = asyncHandler(async (req, res, next) => {
  await Notification.updateMany(
    { recipient: req.user._id, isRead: false },
    { isRead: true }
  )

  res.status(200).json({
    success: true,
    message: 'All notifications marked as read successfully'
  })
})
