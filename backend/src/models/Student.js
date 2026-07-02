import mongoose from 'mongoose'

const studentSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    studentId: {
      type: String,
      required: [true, 'Please provide student Roll Number / ID'],
      unique: true,
      trim: true
    },
    course: {
      type: String,
      required: [true, 'Please provide registered course name'],
      trim: true
    },
    year: {
      type: Number,
      required: [true, 'Please provide study year (e.g. 1, 2, 3, 4)']
    },
    phone: {
      type: String,
      trim: true
    },
    parentName: {
      type: String,
      required: [true, 'Please provide parent/guardian name'],
      trim: true
    },
    parentPhone: {
      type: String,
      required: [true, 'Please provide parent/guardian contact number'],
      trim: true
    },
    parentEmail: {
      type: String,
      trim: true,
      lowercase: true
    },
    hostelName: {
      type: String,
      trim: true
    },
    roomNumber: {
      type: String,
      trim: true
    },
    balanceDue: {
      type: Number,
      default: 0
    },
    cautionDeposit: {
      type: Number,
      default: 0
    },
    status: {
      type: String,
      enum: ['active', 'graduated', 'suspended'],
      default: 'active'
    }
  },
  { timestamps: true }
)

const Student = mongoose.model('Student', studentSchema)

export default Student
