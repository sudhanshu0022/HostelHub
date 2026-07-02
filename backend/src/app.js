import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import morgan from 'morgan'
import rateLimit from 'express-rate-limit'
import authRoutes from './routes/authRoutes.js'
import studentRoutes from './routes/studentRoutes.js'
import wardenRoutes from './routes/wardenRoutes.js'
import adminRoutes from './routes/adminRoutes.js'
import roomRoutes from './routes/roomRoutes.js'
import complaintRoutes from './routes/complaintRoutes.js'
import leaveRoutes from './routes/leaveRoutes.js'
import visitorRoutes from './routes/visitorRoutes.js'
import attendanceRoutes from './routes/attendanceRoutes.js'
import messRoutes from './routes/messRoutes.js'
import notificationRoutes from './routes/notificationRoutes.js'
import chatRoutes from './routes/chatRoutes.js'
import analyticsRoutes from './routes/analyticsRoutes.js'
import noticeRoutes from './routes/noticeRoutes.js'

const app = express()

// Security Headers
app.use(helmet())

// Custom Cookie Parser Middleware
app.use((req, res, next) => {
  req.cookies = {}
  const cookieHeader = req.headers.cookie
  if (cookieHeader) {
    cookieHeader.split(';').forEach((cookie) => {
      const parts = cookie.split('=')
      const name = parts[0].trim()
      const val = parts.slice(1).join('=') // handle values with "="
      req.cookies[name] = decodeURIComponent(val || '')
    })
  }
  next()
})

// CORS setup - configure to accept local frontend port 5173
let allowedOrigin = process.env.FRONTEND_URL || 'http://localhost:5173'
if (allowedOrigin.endsWith('/')) {
  allowedOrigin = allowedOrigin.slice(0, -1)
}

app.use(cors({
  origin: allowedOrigin,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS']
}))

// Logging
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('dev'))
}

// Body parsers
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 200, // limit each IP to 200 requests per windowMs
  message: {
    success: false,
    message: 'Too many requests from this IP, please try again after 15 minutes'
  },
  standardHeaders: true,
  legacyHeaders: false
})
app.use('/api', limiter)

// Register Routes
app.use('/api/v1/auth', authRoutes)
app.use('/api/v1/student', studentRoutes)
app.use('/api/v1/warden', wardenRoutes)
app.use('/api/v1/admin', adminRoutes)
app.use('/api/v1/rooms', roomRoutes)
app.use('/api/v1/complaints', complaintRoutes)
app.use('/api/v1/leaves', leaveRoutes)
app.use('/api/v1/visitors', visitorRoutes)
app.use('/api/v1/attendance', attendanceRoutes)
app.use('/api/v1/mess', messRoutes)
app.use('/api/v1/notifications', notificationRoutes)
app.use('/api/v1/chats', chatRoutes)
app.use('/api/v1/analytics', analyticsRoutes)
app.use('/api/v1/notices', noticeRoutes)

// API Health Check
app.get('/api/v1/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'HostelHub API is running smoothly',
    timestamp: new Date().toISOString()
  })
})

// Global Error Handler
app.use((err, req, res, next) => {
  const statusCode = err.statusCode || 500
  res.status(statusCode).json({
    success: false,
    message: err.message || 'Internal Server Error',
    stack: process.env.NODE_ENV === 'production' ? null : err.stack
  })
})

export default app
