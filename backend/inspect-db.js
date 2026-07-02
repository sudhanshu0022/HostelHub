import mongoose from 'mongoose'
import dotenv from 'dotenv'
import User from './src/models/User.js'
import Student from './src/models/Student.js'

dotenv.config()

const inspect = async () => {
  const mongoUri = process.env.MONGO_URI
  try {
    await mongoose.connect(mongoUri)
    const users = await User.find({}, 'name email role status isVerified')
    const students = await Student.find({}).populate('user', 'name email')
    console.log('--- Users ---')
    console.log(JSON.stringify(users, null, 2))
    console.log('--- Students ---')
    console.log(JSON.stringify(students, null, 2))
  } catch (error) {
    console.error('Error:', error.message)
  } finally {
    await mongoose.connection.close()
  }
}

inspect()
