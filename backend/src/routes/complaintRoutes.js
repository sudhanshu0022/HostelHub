import express from 'express'
import { protect, authorize } from '../middleware/authMiddleware.js'
import validate from '../middleware/validate.js'
import upload from '../middleware/uploadMiddleware.js'
import { createComplaintSchema, resolveComplaintSchema } from '../validations/complaintValidation.js'
import {
  getAllComplaints,
  getMyComplaints,
  getComplaintDetails,
  raiseComplaint,
  resolveComplaint
} from '../controllers/complaintController.js'

const router = express.Router()

router.use(protect)

// Get all complaints (Warden/Admin)
router.get('/', authorize('warden', 'admin'), getAllComplaints)

// Get current student's complaints
router.get('/my', authorize('student'), getMyComplaints)

// Raise a complaint with optional image upload
router.post(
  '/',
  authorize('student'),
  upload.single('image'),
  (req, res, next) => {
    // If validator fails, Multer temp file should be handled (it is already handled inside custom error catches)
    next()
  },
  validate(createComplaintSchema),
  raiseComplaint
)

router.get('/:id', getComplaintDetails)

// Resolve complaint (Warden/Admin)
router.put('/:id/resolve', authorize('warden', 'admin'), validate(resolveComplaintSchema), resolveComplaint)

export default router
