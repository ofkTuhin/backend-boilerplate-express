import { z } from 'zod'

const loginUser = z.object({
  body: z
    .object({
      email: z.string().email('Email must be a valid email'),
      password: z.string().min(8, 'Password must be at least 8 characters'),
      phoneNumber: z.string().min(10, 'Mobile number must be at least 10 characters').optional(),
      deviceMeta: z.record(z.string().min(1, 'Meta value must not be empty')).optional(),
    })
    .strict(),
})

export const loginValidation = {
  loginUser,
}

export type TLoginValidation = z.infer<typeof loginUser>['body']
