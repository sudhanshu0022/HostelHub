import mongoose from 'mongoose'
import dotenv from 'dotenv'
import User from './src/models/User.js'

dotenv.config()

const inspect = async () => {
  const mongoUri = process.env.MONGO_URI
  try {
    await mongoose.connect(mongoUri)
    const wardens = await User.find({ role: 'warden' })
    console.log('--- Wardens in Database ---')
    console.log(JSON.stringify(wardens, null, 2))
  } catch (error) {
    console.error('Error:', error.message)
  } finally {
    await mongoose.connection.close()
  }
}

inspect()
