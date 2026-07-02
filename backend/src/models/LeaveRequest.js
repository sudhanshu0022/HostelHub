import mongoose from 'mongoose'

const leaveRequestSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    startDate: {
      type: Date,
      required: [true, 'Please provide leave start date']
    },
    endDate: {
      type: Date,
      required: [true, 'Please provide leave end date']
    },
    reason: {
      type: String,
      required: [true, 'Please provide reason for leave application'],
      trim: true
    },
    status: {
      type: String,
      enum: ['Pending', 'Approved', 'Rejected'],
      default: 'Pending'
    },
    remarks: {
      type: String,
      trim: true
    },
    approvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    approvedAt: {
      type: Date
    }
  },
  { timestamps: true }
)

const LeaveRequest = mongoose.model('LeaveRequest', leaveRequestSchema)

export default LeaveRequest
