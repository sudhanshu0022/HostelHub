import { z } from 'zod'

export const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  role: z.enum(['student', 'warden', 'admin']),
  
  // Student specific parameters (conditionally required)
  studentId: z.string().optional(),
  course: z.string().optional(),
  year: z.number().optional(),
  phone: z.string().optional(),
  parentName: z.string().optional(),
  parentPhone: z.string().optional(),
  parentEmail: z.string().optional(),
  
  // Warden specific parameters (conditionally required)
  employeeId: z.string().optional(),
  assignedHostel: z.string().optional(),
  assignedWings: z.array(z.string()).optional()
})

export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters')
})

export const forgotPasswordSchema = z.object({
  email: z.string().email('Invalid email address')
})

export const resetPasswordSchema = z.object({
  password: z.string().min(6, 'Password must be at least 6 characters')
})
