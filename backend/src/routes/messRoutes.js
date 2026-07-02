import express from 'express'
import { protect, authorize } from '../middleware/authMiddleware.js'
import validate from '../middleware/validate.js'
import { updateMenuSchema, submitFeedbackSchema } from '../validations/messValidation.js'
import {
  getMessMenu,
  updateMessMenu,
  submitMessFeedback,
  getMessFeedback
} from '../controllers/messController.js'

const router = express.Router()

router.use(protect)

// Menu routes
router.get('/menu', getMessMenu)
router.put('/menu/:day', authorize('warden', 'admin'), validate(updateMenuSchema), updateMessMenu)

// Feedback routes
router.post('/feedback', authorize('student'), validate(submitFeedbackSchema), submitMessFeedback)
router.get('/feedback', authorize('warden', 'admin'), getMessFeedback)

export default router
