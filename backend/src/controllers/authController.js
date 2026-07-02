import crypto from 'crypto'
import jwt from 'jsonwebtoken'
import User from '../models/User.js'
import Student from '../models/Student.js'
import Warden from '../models/Warden.js'
import CustomError from '../utils/customError.js'
import asyncHandler from '../utils/asyncHandler.js'
import sendEmail from '../utils/sendEmail.js'
import { generateAccessToken, generateRefreshToken } from '../utils/generateToken.js'

// @desc    Register a new user (Student / Warden / Admin)
// @route   POST /api/v1/auth/register
// @access  Public
export const registerUser = asyncHandler(async (req, res, next) => {
  const { name, email, password, role } = req.body

  // Check if user already exists
  const userExists = await User.findOne({ email })
  if (userExists) {
    return next(new CustomError('User with this email already exists', 400))
  }

  // Generate Email Verification Token
  const verificationToken = crypto.randomBytes(20).toString('hex')
  const verificationTokenExpire = Date.now() + 24 * 60 * 60 * 1000 // 24 hours

  // Create Base User credentials
  const user = await User.create({
    name,
    email,
    password,
    role,
    verificationToken,
    verificationTokenExpire
  })

  // Role-Specific Profile setup
  if (role === 'student') {
    const { studentId, course, year, phone, parentName, parentPhone, parentEmail } = req.body
    if (!studentId || !course || !year || !parentName || !parentPhone) {
      // Cleanup base user if registration fails
      await User.findByIdAndDelete(user._id)
      return next(new CustomError('Missing student profile validation attributes', 400))
    }
    
    // Check roll number uniqueness
    const rollExists = await Student.findOne({ studentId })
    if (rollExists) {
      await User.findByIdAndDelete(user._id)
      return next(new CustomError('Roll number already registered', 400))
    }

    await Student.create({
      user: user._id,
      studentId,
      course,
      year,
      phone,
      parentName,
      parentPhone,
      parentEmail
    })
  } else if (role === 'warden') {
    const { employeeId, assignedHostel, assignedWings } = req.body
    if (!employeeId || !assignedHostel) {
      await User.findByIdAndDelete(user._id)
      return next(new CustomError('Missing warden profile validation attributes', 400))
    }

    // Check employee key uniqueness
    const empExists = await Warden.findOne({ employeeId })
    if (empExists) {
      await User.findByIdAndDelete(user._id)
      return next(new CustomError('Employee ID already registered', 400))
    }

    await Warden.create({
      user: user._id,
      employeeId,
      assignedHostel,
      assignedWings: assignedWings || []
    })
  }

  // Send verification email
  const verifyUrl = `${req.protocol}://${req.get('host')}/api/v1/auth/verify/${verificationToken}`
  const message = `Welcome to HostelHub! Please verify your email by clicking the link: \n\n ${verifyUrl}`
  
  try {
    await sendEmail({
      email: user.email,
      subject: 'HostelHub - Email Verification',
      message
    })
  } catch (error) {
    console.error(`Email delivery failure: ${error.message}`)
    // Do not fail user creation, but flag it
  }

  // Return tokens
  const accessToken = generateAccessToken(user._id)
  const refreshToken = generateRefreshToken(user._id)

  setRefreshTokenCookie(res, refreshToken)

  res.status(201).json({
    success: true,
    message: 'User registered successfully. Verification email sent.',
    accessToken,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      isVerified: user.isVerified
    }
  })
})

// @desc    Login user
// @route   POST /api/v1/auth/login
// @access  Public
export const loginUser = asyncHandler(async (req, res, next) => {
  const { email, password } = req.body

  // Check user existence
  const user = await User.findOne({ email }).select('+password')
  if (!user) {
    return next(new CustomError('Invalid credentials', 401))
  }

  // Check account status
  if (user.status === 'suspended') {
    return next(new CustomError('Your account has been suspended. Contact support.', 403))
  }

  // Match password
  const isMatch = await user.matchPassword(password)
  if (!isMatch) {
    return next(new CustomError('Invalid credentials', 401))
  }

  // Fetch role specifics
  let roleData = null
  if (user.role === 'student') {
    roleData = await Student.findOne({ user: user._id })
  } else if (user.role === 'warden') {
    roleData = await Warden.findOne({ user: user._id })
  }

  // Generate tokens
  const accessToken = generateAccessToken(user._id)
  const refreshToken = generateRefreshToken(user._id)

  setRefreshTokenCookie(res, refreshToken)

  res.status(200).json({
    success: true,
    message: 'LoggedIn successfully',
    accessToken,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      avatar: user.avatar,
      isVerified: user.isVerified,
      profile: roleData
    }
  })
})

// @desc    Logout user
// @route   POST /api/v1/auth/logout
// @access  Private
export const logoutUser = asyncHandler(async (req, res, next) => {
  res.cookie('refreshToken', 'none', {
    httpOnly: true,
    expires: new Date(Date.now() + 10 * 1000)
  })

  res.status(200).json({
    success: true,
    message: 'Logged out successfully'
  })
})

// @desc    Verify email address
// @route   GET /api/v1/auth/verify/:token
// @access  Public
export const verifyEmail = asyncHandler(async (req, res, next) => {
  const verificationToken = req.params.token

  const user = await User.findOne({
    verificationToken,
    verificationTokenExpire: { $gt: Date.now() }
  })

  if (!user) {
    return next(new CustomError('Invalid or expired verification token', 400))
  }

  user.isVerified = true
  user.verificationToken = undefined
  user.verificationTokenExpire = undefined
  await user.save()

  res.status(200).json({
    success: true,
    message: 'Email address verified successfully!'
  })
})

// @desc    Forgot Password
// @route   POST /api/v1/auth/forgot-password
// @access  Public
export const forgotPassword = asyncHandler(async (req, res, next) => {
  const { email } = req.body

  const user = await User.findOne({ email })
  if (!user) {
    return next(new CustomError('User not found with this email', 404))
  }

  // Generate Reset Token
  const resetToken = crypto.randomBytes(20).toString('hex')
  user.resetPasswordToken = resetToken
  user.resetPasswordExpire = Date.now() + 10 * 60 * 1000 // 10 minutes
  await user.save()

  // Reset Link URL (pointing to the frontend reset password page)
  const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173'
  const resetUrl = `${frontendUrl}/auth/reset-password/${resetToken}`
  const message = `You requested a password reset. Please click the link to reset your credentials: \n\n ${resetUrl}`

  try {
    await sendEmail({
      email: user.email,
      subject: 'HostelHub - Password Reset',
      message
    })

    res.status(200).json({
      success: true,
      message: 'Password reset link sent to your email.'
    })
  } catch (error) {
    user.resetPasswordToken = undefined
    user.resetPasswordExpire = undefined
    await user.save()

    return next(new CustomError('Email reset link delivery failed', 500))
  }
})

// @desc    Reset Password
// @route   PUT /api/v1/auth/reset-password/:token
// @access  Public
export const resetPassword = asyncHandler(async (req, res, next) => {
  const resetPasswordToken = req.params.token

  const user = await User.findOne({
    resetPasswordToken,
    resetPasswordExpire: { $gt: Date.now() }
  })

  if (!user) {
    return next(new CustomError('Invalid or expired reset token', 400))
  }

  // Set new password
  user.password = req.body.password
  user.resetPasswordToken = undefined
  user.resetPasswordExpire = undefined
  await user.save()

  res.status(200).json({
    success: true,
    message: 'Password reset successful!'
  })
})

// @desc    Refresh access token
// @route   POST /api/v1/auth/refresh-token
// @access  Public
export const refreshAccessToken = asyncHandler(async (req, res, next) => {
  const refreshToken = req.cookies?.refreshToken || req.body.refreshToken

  if (!refreshToken) {
    return next(new CustomError('Refresh token is required', 400))
  }

  try {
    const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET)
    const user = await User.findById(decoded.id)

    if (!user) {
      return next(new CustomError('User not found', 404))
    }

    if (user.status === 'suspended') {
      return next(new CustomError('User account suspended', 403))
    }

    const newAccessToken = generateAccessToken(user._id)
    const newRefreshToken = generateRefreshToken(user._id)

    setRefreshTokenCookie(res, newRefreshToken)

    res.status(200).json({
      success: true,
      accessToken: newAccessToken
    })
  } catch (error) {
    return next(new CustomError('Invalid or expired refresh token', 401))
  }
})

// Helper to set HTTP-only cookie
const setRefreshTokenCookie = (res, token) => {
  const isProduction = process.env.NODE_ENV === 'production'
  res.cookie('refreshToken', token, {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? 'none' : 'lax', // 'none' allows cross-site transfer over https
    maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
  })
}
