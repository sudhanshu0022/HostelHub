import { z } from 'zod'

export const createLeaveSchema = z.object({
  startDate: z.string().refine((val) => !isNaN(Date.parse(val)), 'Invalid start date format'),
  endDate: z.string().refine((val) => !isNaN(Date.parse(val)), 'Invalid end date format'),
  reason: z.string().min(5, 'Reason must be at least 5 characters')
}).refine((data) => new Date(data.endDate) >= new Date(data.startDate), {
  message: 'End date must be on or after start date',
  path: ['endDate']
})

export const approveLeaveSchema = z.object({
  status: z.enum(['Approved', 'Rejected']),
  remarks: z.string().optional()
})
