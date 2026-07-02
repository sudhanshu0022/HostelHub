import express from 'express'
import { protect, authorize } from '../middleware/authMiddleware.js'
import {
  getAdminAnalytics,
  getWardenAnalytics,
  getStudentAnalytics
} from '../controllers/analyticsController.js'

const router = express.Router()

router.use(protect)

router.get('/admin', authorize('admin'), getAdminAnalytics)
router.get('/warden', authorize('warden'), getWardenAnalytics)
router.get('/student', authorize('student'), getStudentAnalytics)

export default router
