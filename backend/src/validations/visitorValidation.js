import { z } from 'zod'

export const createVisitorSchema = z.object({
  name: z.string().min(2, 'Visitor name is required'),
  mobile: z.string().min(10, 'Mobile number must be at least 10 digits'),
  relation: z.string().min(2, 'Relationship is required'),
  purpose: z.string().min(3, 'Purpose must be at least 3 characters')
})

export const updateVisitorStatusSchema = z.object({
  status: z.enum(['Approved', 'Rejected', 'CheckedIn', 'CheckedOut']),
  remarks: z.string().optional()
})
