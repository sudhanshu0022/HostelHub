import mongoose from 'mongoose'

const attendanceSessionSchema = new mongoose.Schema(
  {
    warden: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    token: {
      type: String,
      required: true,
      unique: true
    },
    location: {
      type: String,
      default: 'Main Entrance Lobby'
    },
    expiresAt: {
      type: Date,
      required: true
    },
    isActive: {
      type: Boolean,
      default: true
    }
  },
  { timestamps: true }
)

const AttendanceSession = mongoose.model('AttendanceSession', attendanceSessionSchema)

export default AttendanceSession
