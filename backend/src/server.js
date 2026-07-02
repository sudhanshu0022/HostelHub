import dotenv from 'dotenv'
import app from './app.js'
import connectDB from './config/db.js'
import { initSocket } from './sockets/socketManager.js'

// Load environment variables
dotenv.config()

const PORT = process.env.PORT || 5000

const startServer = async () => {
  // Connect to Database
  await connectDB()

  // Start listener
  const server = app.listen(PORT, () => {
    console.log(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`)
  })

  // Initialize Socket.IO Server
  initSocket(server)

  // Handle unhandled promise rejections gracefully
  process.on('unhandledRejection', (err) => {
    console.error(`Unhandled Rejection Error: ${err.message}`)
    server.close(() => process.exit(1))
  })
}

startServer()
