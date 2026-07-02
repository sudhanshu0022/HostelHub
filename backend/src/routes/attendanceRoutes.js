import express from 'express'
import { protect, authorize } from '../middleware/authMiddleware.js'
import validate from '../middleware/validate.js'
import { createSessionSchema, scanQRAttendanceSchema } from '../validations/attendanceValidation.js'
import {
  createAttendanceSession,
  scanQRAttendance,
  getAttendanceReport,
  getMyAttendance,
  saveManualAttendance
} from '../controllers/attendanceController.js'

const router = express.Router()

router.use(protect)

// Warden/Admin creates curfews session
router.post('/session', authorize('warden', 'admin'), validate(createSessionSchema), createAttendanceSession)

// Student scans verification code
router.post('/scan', authorize('student'), validate(scanQRAttendanceSchema), scanQRAttendance)

// Warden/Admin logs manual attendance
router.post('/manual', authorize('warden', 'admin'), saveManualAttendance)

// Warden/Admin queries report logs
router.get('/report', authorize('warden', 'admin'), getAttendanceReport)

// Student queries personal logs
router.get('/my', authorize('student'), getMyAttendance)

export default router
