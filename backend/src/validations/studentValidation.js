import { z } from 'zod'

export const updateProfileSchema = z.object({
  phone: z.string().min(10, 'Phone number must be at least 10 digits').optional(),
  parentPhone: z.string().min(10, 'Parent phone number must be at least 10 digits').optional(),
  parentEmail: z.string().email('Invalid email address').optional().or(z.literal(''))
})
