import jwt from 'jsonwebtoken'
import User from '../models/User.js'
import CustomError from '../utils/customError.js'
import asyncHandler from '../utils/asyncHandler.js'

// Protect routes - Verify JWT Access Token in headers
export const protect = asyncHandler(async (req, res, next) => {
  let token

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1]
  }

  if (!token) {
    return next(new CustomError('Not authorized to access this route', 401))
  }

  try {
    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET)

    // Get user from the token and attach to request object
    req.user = await User.findById(decoded.id)
    if (!req.user) {
      return next(new CustomError('User no longer exists', 401))
    }

    if (req.user.status === 'suspended') {
      return next(new CustomError('Account suspended. Access denied.', 403))
    }

    next()
  } catch (error) {
    return next(new CustomError('Not authorized to access this route', 401))
  }
})

// Authorize roles - Restrict access based on allowed roles array
export const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return next(new CustomError('User reference missing from request context', 500))
    }

    if (!roles.includes(req.user.role)) {
      return next(
        new CustomError(
          `User role '${req.user.role}' is not authorized to access this resource`,
          403
        )
      )
    }
    
    next()
  }
}
