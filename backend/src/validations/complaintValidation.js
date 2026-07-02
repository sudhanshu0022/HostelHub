import { z } from 'zod'

export const createComplaintSchema = z.object({
  category: z.enum(['Electricity', 'Water', 'Internet', 'Cleaning', 'Plumbing', 'Furniture', 'Security', 'Others']),
  title: z.string().min(3, 'Title must be at least 3 characters'),
  description: z.string().min(5, 'Description must be at least 5 characters'),
  severity: z.enum(['low', 'medium', 'high']).optional()
})

export const resolveComplaintSchema = z.object({
  remarks: z.string().min(2, 'Resolution remarks are required'),
  status: z.enum(['Pending', 'Assigned', 'In Progress', 'Resolved', 'Closed']).optional()
})
