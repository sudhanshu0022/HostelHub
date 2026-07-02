import mongoose from 'mongoose'

const complaintSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    category: {
      type: String,
      required: [true, 'Please provide complaint category'],
      enum: ['Electricity', 'Water', 'Internet', 'Cleaning', 'Plumbing', 'Furniture', 'Security', 'Others']
    },
    title: {
      type: String,
      required: [true, 'Please provide complaint title'],
      trim: true
    },
    description: {
      type: String,
      required: [true, 'Please provide description of grievance'],
      trim: true
    },
    roomNumber: {
      type: String,
      required: [true, 'Please provide room number associated with complaint']
    },
    hostelName: {
      type: String,
      required: [true, 'Please provide hostel name block associated with complaint']
    },
    status: {
      type: String,
      enum: ['Pending', 'Assigned', 'In Progress', 'Resolved', 'Closed'],
      default: 'Pending'
    },
    severity: {
      type: String,
      enum: ['low', 'medium', 'high'],
      default: 'medium'
    },
    imageUrl: {
      type: String
    },
    remarks: {
      type: String,
      trim: true
    },
    resolvedAt: {
      type: Date
    }
  },
  { timestamps: true }
)

const Complaint = mongoose.model('Complaint', complaintSchema)

export default Complaint
