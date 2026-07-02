import dotenv from 'dotenv'
import mongoose from 'mongoose'
import User from './src/models/User.js'
import axios from 'axios'

dotenv.config()

const test = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI)
    console.log('📡 Connected to MongoDB Atlas.')

    const email = 'agarwalsudhanshu772@gmail.com'
    const user = await User.findOne({ email })

    if (!user) {
      console.log(`❌ User with email ${email} does not exist in the database!`)
      console.log('Let\'s register a dummy student with this email so we can test reset links.')
      
      // Register dummy user via API
      console.log('📡 Sending POST /api/v1/auth/register...')
      const regRes = await axios.post('http://localhost:5000/api/v1/auth/register', {
        name: 'Sudhanshu Test',
        email: email,
        password: 'Password@123',
        role: 'student',
        studentId: 'STD998877',
        course: 'Computer Science',
        year: 3,
        phone: '9876543210',
        parentName: 'Parent Test',
        parentPhone: '9876543211',
        parentEmail: 'parent@test.com'
      })
      console.log('🎉 Registered user:', regRes.data)
    } else {
      console.log(`✅ User ${email} already exists in database.`)
    }

    console.log('📡 Sending POST /api/v1/auth/forgot-password...')
    const resetRes = await axios.post('http://localhost:5000/api/v1/auth/forgot-password', {
      email
    })
    console.log('🎉 Forgot Password API response:', resetRes.data)

  } catch (error) {
    if (error.response) {
      console.error('❌ Request failed:', error.response.data)
    } else {
      console.error('❌ Error:', error.message)
    }
  } finally {
    await mongoose.disconnect()
  }
}

test()
