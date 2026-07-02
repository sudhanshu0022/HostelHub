import express from 'express'
import { protect, authorize } from '../middleware/authMiddleware.js'
import { getNotices, createNotice, deleteNotice } from '../controllers/noticeController.js'

const router = express.Router()

router.use(protect)

router.get('/', getNotices)
router.post('/', authorize('warden', 'admin'), createNotice)
router.delete('/:id', authorize('warden', 'admin'), deleteNotice)

export default router
