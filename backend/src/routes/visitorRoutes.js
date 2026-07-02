import express from 'express'
import { protect, authorize } from '../middleware/authMiddleware.js'
import validate from '../middleware/validate.js'
import { createVisitorSchema, updateVisitorStatusSchema } from '../validations/visitorValidation.js'
import {
  getAllVisitors,
  getMyVisitors,
  getVisitorDetails,
  requestVisitor,
  updateVisitorStatus
} from '../controllers/visitorController.js'

const router = express.Router()

router.use(protect)

// Get all visitors (Warden/Admin)
router.get('/', authorize('warden', 'admin'), getAllVisitors)

// Get current student's visitors
router.get('/my', authorize('student'), getMyVisitors)

// Request a visitor pass (Student)
router.post('/', authorize('student'), validate(createVisitorSchema), requestVisitor)

router.get('/:id', getVisitorDetails)

// Update status (Warden/Admin)
router.put('/:id/status', authorize('warden', 'admin'), validate(updateVisitorStatusSchema), updateVisitorStatus)

export default router
