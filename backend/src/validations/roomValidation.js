import { z } from 'zod'

export const createRoomSchema = z.object({
  roomNumber: z.string().min(1, 'Room number is required'),
  hostelName: z.string().min(1, 'Hostel name is required'),
  type: z.enum(['single', 'double', 'triple']),
  rentPerSemester: z.number().min(0, 'Rent must be positive'),
  facilities: z.array(z.string()).optional()
})

export const updateRoomSchema = z.object({
  hostelName: z.string().optional(),
  type: z.enum(['single', 'double', 'triple']).optional(),
  rentPerSemester: z.number().min(0).optional(),
  facilities: z.array(z.string()).optional(),
  status: z.enum(['available', 'full', 'maintenance']).optional()
})
