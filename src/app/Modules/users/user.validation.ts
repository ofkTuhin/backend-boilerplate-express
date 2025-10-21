import { UserType } from 'generated/prisma'
import { z } from 'zod'

export const createUserSchema = z.object({
  body: z
    .object({
      firstName: z
        .string()
        .min(2, 'First Name must be at least 2 characters')
        .max(50, 'First Name must be between 2 and 50 characters')
        .optional(),
      lastName: z
        .string()
        .min(2, 'Last Name must be at least 2 characters')
        .max(50, 'Last Name must be between 2 and 50 characters')
        .optional(),
      email: z.string().email('Email must be a valid email'),

      password: z.string().min(8, 'Password must be at least 8 characters').optional(),

      countryCode: z.string().max(5, 'Country code too long').optional(),
      phoneNumber: z
        .string()
        .regex(
          /^(\+\d{1,4}\s?)?(\d{1,4}[-.\s]?)?\(?\d{1,6}\)?[-.\s]?\d{1,9}([-.\s]?\d{1,5})?$/,
          'Phone number must be a valid number'
        )
        .optional(),
      registrationStatus: z.string().max(50).optional(),
      status: z.boolean().optional(),
      isVerified: z.boolean().optional(),
      isDeleted: z.boolean().optional(),
      createdBy: z.string().uuid().optional(),
      roleId: z.string().uuid({ message: 'RoleId must be a valid UUID' }),
      companyId: z.string().uuid({ message: 'CompanyId must be a valid UUID' }).optional(),
      userType: z.enum(Object.values(UserType) as [string, ...string[]]).optional(),
      branchIds: z.array(z.string().uuid({ message: 'BranchId must be a valid UUID' })).optional(),
      userMeta: z.record(z.string()).optional(),
    })
    .strict(),
})

export const updateUserSchema = z.object({
  body: z.object({
    email: z.string().email().optional(),

    firstName: z
      .string()
      .min(2, 'First Name must be at least 2 characters')
      .max(50, 'First Name must be between 2 and 50 characters')
      .optional(),
    lastName: z
      .string()
      .min(2, 'Last Name must be at least 2 characters')
      .max(50, 'Last Name must be between 2 and 50 characters')
      .optional(),
    phoneNumber: z
      .string()
      .min(10, 'Phone Number must contain at least 10 character(s)')
      .optional(),
    roleId: z.string().optional(),
    companyId: z.string().optional(),
    userType: z.string().optional(),
    userMeta: z.record(z.any()).optional(),
    branchIds: z.array(z.string().uuid({ message: 'BranchId must be a valid UUID' })).optional(),
  }),
})

export type TCreateUserValidation = z.infer<typeof createUserSchema>['body']

export type TUpdateUserValidation = z.infer<typeof updateUserSchema>['body']

export const userValidation = {
  createUserSchema,
  updateUserSchema,
}
