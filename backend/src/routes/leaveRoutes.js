import express from 'express'
import { protect, authorize } from '../middleware/authMiddleware.js'
import validate from '../middleware/validate.js'
import { createLeaveSchema, approveLeaveSchema } from '../validations/leaveValidation.js'
import {
  getAllLeaveRequests,
  getMyLeaveRequests,
  getLeaveRequestDetails,
  applyLeave,
  reviewLeaveRequest
} from '../controllers/leaveController.js'

const router = express.Router()

router.use(protect)

// Get all leave requests (Warden/Admin)
router.get('/', authorize('warden', 'admin'), getAllLeaveRequests)

// Get current student's leave history
router.get('/my', authorize('student'), getMyLeaveRequests)

// Apply for leave (Student)
router.post('/', authorize('student'), validate(createLeaveSchema), applyLeave)

router.get('/:id', getLeaveRequestDetails)

// Review leave request (Warden/Admin)
router.put('/:id/review', authorize('warden', 'admin'), validate(approveLeaveSchema), reviewLeaveRequest)

export default router
