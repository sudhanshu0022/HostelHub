import { z } from 'zod'

export const createSessionSchema = z.object({
  location: z.string().optional(),
  expiresInMinutes: z.number().min(1).max(60).optional()
})

export const scanQRAttendanceSchema = z.object({
  token: z.string().min(1, 'Session token is required')
})
