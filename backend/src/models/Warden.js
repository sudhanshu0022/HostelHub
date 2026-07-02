import mongoose from 'mongoose'

const wardenSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    employeeId: {
      type: String,
      required: [true, 'Please provide warden Employee ID'],
      unique: true,
      trim: true
    },
    phone: {
      type: String,
      trim: true
    },
    assignedHostel: {
      type: String,
      required: [true, 'Please provide assigned hostel block']
    },
    assignedWings: {
      type: [String],
      default: []
    },
    status: {
      type: String,
      enum: ['active', 'inactive'],
      default: 'active'
    }
  },
  { timestamps: true }
)

const Warden = mongoose.model('Warden', wardenSchema)

export default Warden
