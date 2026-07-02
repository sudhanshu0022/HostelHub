import MessMenu from '../models/MessMenu.js'
import MessFeedback from '../models/MessFeedback.js'
import CustomError from '../utils/customError.js'
import asyncHandler from '../utils/asyncHandler.js'

// Helper to format date as YYYY-MM-DD
const getLocalDateString = () => {
  const date = new Date()
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

// @desc    Get the entire weekly mess menu
// @route   GET /api/v1/mess/menu
// @access  Private
export const getMessMenu = asyncHandler(async (req, res, next) => {
  const menu = await MessMenu.find().sort({
    day: 1 // Sort days (using Mongoose pre-sorting or manual sort)
  })

  // Sort days in correct weekly order: Monday -> Sunday
  const daysOrder = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
  const sortedMenu = menu.sort((a, b) => daysOrder.indexOf(a.day) - daysOrder.indexOf(b.day))

  res.status(200).json({
    success: true,
    count: sortedMenu.length,
    data: sortedMenu
  })
})

// @desc    Warden/Admin updates mess menu for a specific day
// @route   PUT /api/v1/mess/menu/:day
// @access  Private (Warden/Admin)
export const updateMessMenu = asyncHandler(async (req, res, next) => {
  const { day } = req.params
  const { breakfast, lunch, snacks, dinner } = req.body

  const validDays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
  if (!validDays.includes(day)) {
    return next(new CustomError('Invalid day of the week requested', 400))
  }

  let menu = await MessMenu.findOne({ day })

  if (!menu) {
    // If not found, create new menu item for the day
    menu = new MessMenu({
      day,
      breakfast: breakfast || 'Not scheduled',
      lunch: lunch || 'Not scheduled',
      snacks: snacks || 'Not scheduled',
      dinner: dinner || 'Not scheduled'
    })
  } else {
    // Update existing fields
    if (breakfast !== undefined) menu.breakfast = breakfast
    if (lunch !== undefined) menu.lunch = lunch
    if (snacks !== undefined) menu.snacks = snacks
    if (dinner !== undefined) menu.dinner = dinner
  }

  await menu.save()

  res.status(200).json({
    success: true,
    message: `Mess menu for ${day} updated successfully`,
    data: menu
  })
})

// @desc    Student submits feedback and rating for a meal
// @route   POST /api/v1/mess/feedback
// @access  Private/Student
export const submitMessFeedback = asyncHandler(async (req, res, next) => {
  const { mealType, rating, comment } = req.body
  const todayStr = getLocalDateString()

  // Verify duplicate check
  const duplicate = await MessFeedback.findOne({
    student: req.user._id,
    date: todayStr,
    mealType
  })

  if (duplicate) {
    return next(new CustomError(`You have already reviewed today's ${mealType} meal`, 400))
  }

  const feedback = await MessFeedback.create({
    student: req.user._id,
    mealType,
    rating,
    comment,
    date: todayStr
  })

  res.status(201).json({
    success: true,
    message: 'Feedback submitted successfully. Thank you!',
    data: feedback
  })
})

// @desc    Get all feedback and average meal ratings reports
// @route   GET /api/v1/mess/feedback
// @access  Private (Warden/Admin)
export const getMessFeedback = asyncHandler(async (req, res, next) => {
  const feedbacks = await MessFeedback.find()
    .populate('student', 'name email avatar')
    .sort('-createdAt')

  // Calculate Average Ratings per Meal category
  const aggregateRatings = await MessFeedback.aggregate([
    {
      $group: {
        _id: '$mealType',
        averageRating: { $avg: '$rating' },
        totalReviews: { $sum: 1 }
      }
    }
  ])

  res.status(200).json({
    success: true,
    count: feedbacks.length,
    data: feedbacks,
    analytics: aggregateRatings
  })
})
