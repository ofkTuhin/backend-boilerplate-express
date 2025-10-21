import { z } from 'zod'

export const createPermissionSchema = z.object({
  body: z.object({
    action: z.string().min(1, 'Action is required'),
    moduleId: z.string().uuid(),
  }),
})

export type TCreatePermissionValidation = z.infer<typeof createPermissionSchema>['body']

export const updatePermissionSchema = z.object({
  body: z.object({
    action: z.string().min(1).optional(),
    moduleId: z.string().uuid().optional(),
  }),
})

export type TUpdatePermissionValidation = z.infer<typeof updatePermissionSchema>['body']

export const permissionValidation = {
  createPermissionSchema,
  updatePermissionSchema,
}
