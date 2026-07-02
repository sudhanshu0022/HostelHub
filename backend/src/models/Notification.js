import mongoose from 'mongoose'

const notificationSchema = new mongoose.Schema(
  {
    recipient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    title: {
      type: String,
      required: [true, 'Please provide notification title'],
      trim: true
    },
    message: {
      type: String,
      required: [true, 'Please provide notification body message'],
      trim: true
    },
    type: {
      type: String,
      required: true,
      enum: ['LeaveApproval', 'ComplaintUpdate', 'Notice', 'VisitorApproval', 'FeeReminder', 'Chat', 'General'],
      default: 'General'
    },
    isRead: {
      type: Boolean,
      default: false
    },
    relatedId: {
      type: mongoose.Schema.Types.ObjectId
    }
  },
  { timestamps: true }
)

const Notification = mongoose.model('Notification', notificationSchema)

export default Notification
