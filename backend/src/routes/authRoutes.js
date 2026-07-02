import express from 'express'
import validate from '../middleware/validate.js'
import {
  registerSchema,
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema
} from '../validations/authValidation.js'
import {
  registerUser,
  loginUser,
  logoutUser,
  verifyEmail,
  forgotPassword,
  resetPassword,
  refreshAccessToken
} from '../controllers/authController.js'

const router = express.Router()

router.post('/register', validate(registerSchema), registerUser)
router.post('/login', validate(loginSchema), loginUser)
router.post('/logout', logoutUser)
router.get('/verify/:token', verifyEmail)
router.post('/forgot-password', validate(forgotPasswordSchema), forgotPassword)
router.put('/reset-password/:token', validate(resetPasswordSchema), resetPassword)
router.post('/refresh-token', refreshAccessToken)

export default router
