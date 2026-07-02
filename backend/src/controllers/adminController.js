import User from '../models/User.js'
import asyncHandler from '../utils/asyncHandler.js'

// @desc    Get current admin profile
// @route   GET /api/v1/admin/profile
// @access  Private/Admin
export const getAdminProfile = asyncHandler(async (req, res, next) => {
  // Since Admin has no separate profile extension collection, return user details directly
  res.status(200).json({
    success: true,
    data: {
      id: req.user._id,
      name: req.user.name,
      email: req.user.email,
      role: req.user.role,
      avatar: req.user.avatar,
      isVerified: req.user.isVerified,
      status: req.user.status,
      createdAt: req.user.createdAt
    }
  })
})
