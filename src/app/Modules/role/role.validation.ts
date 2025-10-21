import { z } from 'zod'

export const createRoleSchema = z.object({
  body: z.object({
    name: z.string().min(1, 'Role name is required'),
    description: z.string().max(255).optional(),
    status: z.boolean().optional(),
    permissionIds: z.array(z.string().uuid()).optional(),
    companyId: z.string().uuid().optional(),
    branchId: z.string().uuid().optional(),
  }),
})

export type TCreateRoleValidation = z.infer<typeof createRoleSchema>['body']

export const updateRoleSchema = z.object({
  body: z.object({
    name: z.string().min(1).optional(),
    description: z.string().max(255).optional(),
    status: z.boolean().optional(),
    permissionIds: z.array(z.string().uuid()).optional(),
    companyId: z.string().uuid().optional(),
    branchId: z.string().uuid().optional(),
  }),
})

export type TUpdateRoleValidation = z.infer<typeof updateRoleSchema>['body']

export const roleValidation = {
  createRoleSchema,
  updateRoleSchema,
}
