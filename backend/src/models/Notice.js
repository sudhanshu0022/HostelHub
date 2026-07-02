import mongoose from 'mongoose'

const noticeSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Please provide notice title'],
      trim: true
    },
    content: {
      type: String,
      required: [true, 'Please provide notice content body'],
      trim: true
    },
    important: {
      type: Boolean,
      default: false
    },
    author: {
      type: String,
      default: 'Chief Warden'
    },
    role: {
      type: String,
      default: 'Warden'
    }
  },
  { timestamps: true }
)

const Notice = mongoose.model('Notice', noticeSchema)

export default Notice
