import mongoose from 'mongoose'
import dotenv from 'dotenv'
import Room from './src/models/Room.js'

dotenv.config()

const inspect = async () => {
  const mongoUri = process.env.MONGO_URI
  try {
    await mongoose.connect(mongoUri)
    const rooms = await Room.find({})
    console.log('--- Rooms in Database ---')
    console.log(JSON.stringify(rooms, null, 2))
  } catch (error) {
    console.error('Error:', error.message)
  } finally {
    await mongoose.connection.close()
  }
}

inspect()
