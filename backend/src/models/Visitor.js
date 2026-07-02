import mongoose from 'mongoose'

const visitorSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    name: {
      type: String,
      required: [true, 'Please provide visitor name'],
      trim: true
    },
    mobile: {
      type: String,
      required: [true, 'Please provide visitor mobile number'],
      trim: true
    },
    relation: {
      type: String,
      required: [true, 'Please provide relationship to student'],
      trim: true
    },
    purpose: {
      type: String,
      required: [true, 'Please provide purpose of visit'],
      trim: true
    },
    status: {
      type: String,
      enum: ['Pending', 'Approved', 'Rejected', 'CheckedIn', 'CheckedOut'],
      default: 'Pending'
    },
    entryTime: {
      type: Date
    },
    exitTime: {
      type: Date
    },
    passCode: {
      type: String,
      unique: true
    },
    remarks: {
      type: String,
      trim: true
    },
    approvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }
  },
  { timestamps: true }
)

// Pre-save hook to generate unique passcode
visitorSchema.pre('save', function (next) {
  if (!this.passCode) {
    this.passCode = `VSP-${Math.random().toString(36).substring(2, 8).toUpperCase()}`
  }
  next()
})

const Visitor = mongoose.model('Visitor', visitorSchema)

export default Visitor
