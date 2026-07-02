import express from 'express'
import { protect } from '../middleware/authMiddleware.js'
import { getConversation } from '../controllers/chatController.js'

const router = express.Router()

router.use(protect)

router.get('/:partnerId', getConversation)

export default router
