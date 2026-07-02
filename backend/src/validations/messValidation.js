import { z } from 'zod'

export const updateMenuSchema = z.object({
  breakfast: z.string().min(1, 'Breakfast details cannot be empty').optional(),
  lunch: z.string().min(1, 'Lunch details cannot be empty').optional(),
  snacks: z.string().min(1, 'Snacks details cannot be empty').optional(),
  dinner: z.string().min(1, 'Dinner details cannot be empty').optional()
})

export const submitFeedbackSchema = z.object({
  mealType: z.enum(['Breakfast', 'Lunch', 'Snacks', 'Dinner']),
  rating: z.number().int().min(1).max(5),
  comment: z.string().optional()
})
