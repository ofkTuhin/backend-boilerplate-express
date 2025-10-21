import { z } from 'zod'

import { paramsSchema } from '@/shared/paramsValidation'

export const createModuleSchema = z.object({
  body: z.object({
    id: z.string().uuid().optional(),
    name: z.string().min(1, 'Module name is required'),
    status: z.boolean().default(true),
  }),
})

export type TCreateModuleValidation = z.infer<typeof createModuleSchema>['body']

export const updateModuleSchema = createModuleSchema.partial().extend({ ...paramsSchema.shape })

export type TUpdateModuleValidation = z.infer<typeof updateModuleSchema>

export const moduleValidation = {
  createModuleSchema,
  updateModuleSchema,
}
