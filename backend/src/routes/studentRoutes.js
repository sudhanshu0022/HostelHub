import express from 'express'
import { protect, authorize } from '../middleware/authMiddleware.js'
import validate from '../middleware/validate.js'
import { updateProfileSchema } from '../validations/studentValidation.js'
import {
  getStudentProfile,
  updateStudentProfile,
  getAllStudents,
  updateStudent
} from '../controllers/studentController.js'

const router = express.Router()

router.use(protect)

// Get all students directory (accessible by wardens and admins)
router.get('/', authorize('warden', 'admin'), getAllStudents)

// Update student record (accessible by admin)
router.put('/:id', authorize('admin'), updateStudent)

// Protect profile routes to student role directly on the route definitions
router.route('/profile')
  .get(authorize('student'), getStudentProfile)
  .put(authorize('student'), validate(updateProfileSchema), updateStudentProfile)

export default router
