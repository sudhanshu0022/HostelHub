import mongoose from 'mongoose'

const messMenuSchema = new mongoose.Schema(
  {
    day: {
      type: String,
      required: [true, 'Please specify the day of the week'],
      unique: true,
      enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
    },
    breakfast: {
      type: String,
      required: [true, 'Please provide breakfast details'],
      trim: true
    },
    lunch: {
      type: String,
      required: [true, 'Please provide lunch details'],
      trim: true
    },
    snacks: {
      type: String,
      required: [true, 'Please provide snacks details'],
      trim: true
    },
    dinner: {
      type: String,
      required: [true, 'Please provide dinner details'],
      trim: true
    }
  },
  { timestamps: true }
)

const MessMenu = mongoose.model('MessMenu', messMenuSchema)

export default MessMenu
