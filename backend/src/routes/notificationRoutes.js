import express from 'express'
import { protect } from '../middleware/authMiddleware.js'
import {
  getMyNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead
} from '../controllers/notificationController.js'

const router = express.Router()

router.use(protect)

// Get all notifications for user
router.get('/', getMyNotifications)

// Mark all as read (must place before /:id parameter matching)
router.put('/read-all', markAllNotificationsAsRead)

// Mark single as read
router.put('/:id/read', markNotificationAsRead)

export default router
