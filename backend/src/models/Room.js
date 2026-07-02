import mongoose from 'mongoose'

const roomSchema = new mongoose.Schema(
  {
    roomNumber: {
      type: String,
      required: [true, 'Please provide room number'],
      unique: true,
      trim: true
    },
    hostelName: {
      type: String,
      required: [true, 'Please provide hostel name block']
    },
    type: {
      type: String,
      required: [true, 'Please provide room type sharing'],
      enum: ['single', 'double', 'triple']
    },
    capacity: {
      type: Number,
      required: true
    },
    occupiedCount: {
      type: Number,
      default: 0
    },
    status: {
      type: String,
      enum: ['available', 'full', 'maintenance'],
      default: 'available'
    },
    rentPerSemester: {
      type: Number,
      required: [true, 'Please provide semester rent amount']
    },
    facilities: {
      type: [String],
      default: []
    },
    occupants: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      }
    ]
  },
  { timestamps: true }
)

const Room = mongoose.model('Room', roomSchema)

export default Room
