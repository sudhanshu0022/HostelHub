import express from 'express'
import { protect, authorize } from '../middleware/authMiddleware.js'
import { getAdminProfile } from '../controllers/adminController.js'

const router = express.Router()

// Restrict all routes in this router to authenticated Admins
router.use(protect)
router.use(authorize('admin'))

router.get('/profile', getAdminProfile)

export default router
