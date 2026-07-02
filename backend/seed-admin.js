import mongoose from 'mongoose'
import dotenv from 'dotenv'
import User from './src/models/User.js'

dotenv.config()

const seedAdmin = async () => {
  const mongoUri = process.env.MONGO_URI
  if (!mongoUri) {
    console.error('❌ MONGO_URI is missing in .env file')
    process.exit(1)
  }

  console.log('🌱 Connecting to database to seed default Admin...')
  try {
    await mongoose.connect(mongoUri)
    console.log('✅ Connected to MongoDB.')

    const adminEmail = 'amit.verma@hostelhub.com'
    const existingAdmin = await User.findOne({ email: adminEmail })

    if (existingAdmin) {
      console.log(`ℹ️ Admin account already exists: ${adminEmail}`)
    } else {
      await User.create({
        name: 'Principal Amit Verma',
        email: adminEmail,
        password: 'password123', // Will be hashed automatically by User schema pre-save hook
        role: 'admin',
        isVerified: true
      })
      console.log(`🎉 Admin account successfully created!`)
      console.log(`📧 Email: ${adminEmail}`)
      console.log(`🔑 Password: password123`)
    }

  } catch (error) {
    console.error(`❌ Seeding failed: ${error.message}`)
  } finally {
    await mongoose.connection.close()
    console.log('🏁 Database connection closed.')
  }
}

seedAdmin()
