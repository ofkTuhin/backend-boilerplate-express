import { z } from 'zod'
export const paramsSchema = z.object({
  params: z.object({
    id: z.string().uuid({ message: 'Invalid id: must be a valid Id' }),
  }),
})
