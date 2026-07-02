import mongoose from 'mongoose'

const messFeedbackSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    mealType: {
      type: String,
      required: [true, 'Please specify the meal category reviewed'],
      enum: ['Breakfast', 'Lunch', 'Snacks', 'Dinner']
    },
    rating: {
      type: Number,
      required: [true, 'Please provide meal rating from 1 to 5'],
      min: [1, 'Rating must be at least 1 star'],
      max: [5, 'Rating cannot exceed 5 stars']
    },
    comment: {
      type: String,
      trim: true
    },
    date: {
      type: String, // YYYY-MM-DD
      required: true
    }
  },
  { timestamps: true }
)

// Index to prevent duplicate rating per student per day for the same meal
messFeedbackSchema.index({ student: 1, date: 1, mealType: 1 }, { unique: true })

const MessFeedback = mongoose.model('MessFeedback', messFeedbackSchema)

export default MessFeedback
