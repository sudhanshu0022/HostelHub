import Warden from '../models/Warden.js'
import CustomError from '../utils/customError.js'
import asyncHandler from '../utils/asyncHandler.js'

// @desc    Get current warden profile
// @route   GET /api/v1/warden/profile
// @access  Private/Warden
export const getWardenProfile = asyncHandler(async (req, res, next) => {
  const warden = await Warden.findOne({ user: req.user._id }).populate('user', '-password')

  if (!warden) {
    return next(new CustomError('Warden profile record not found', 404))
  }

  res.status(200).json({
    success: true,
    data: warden
  })
})

// @desc    Get all wardens
// @route   GET /api/v1/warden
// @access  Private/Admin
export const getAllWardens = asyncHandler(async (req, res, next) => {
  const wardens = await Warden.find().populate('user', 'name email avatar role')
  res.status(200).json({
    success: true,
    count: wardens.length,
    data: wardens
  })
})
