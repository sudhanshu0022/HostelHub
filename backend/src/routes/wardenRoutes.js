import express from 'express'
import { protect, authorize } from '../middleware/authMiddleware.js'
import { getWardenProfile, getAllWardens } from '../controllers/wardenController.js'

const router = express.Router()

router.use(protect)

// Get all wardens directory (accessible by admin)
router.get('/', authorize('admin'), getAllWardens)

// Warden profile details (accessible by warden)
router.get('/profile', authorize('warden'), getWardenProfile)

export default router
