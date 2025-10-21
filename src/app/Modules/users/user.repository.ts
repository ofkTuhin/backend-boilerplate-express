import prisma from '@/shared/prisma'
import { Prisma } from 'generated/prisma'
import { BaseRepository } from '../baseRepository/baseRepository'

const defaultSelect = {
  id: true,
  email: true,
  password: false,
  firstName: true,
  lastName: true,
  roleId: true,
  company: false,
  phoneNumber: true,
  companyId: true,
  userType: true,
  status: true,
} as const

type UserSelect = {
  [K in keyof typeof defaultSelect]: boolean
}

export class UserRepository extends BaseRepository<Prisma.UserDelegate> {
  constructor() {
    super(prisma.user)
  }

  // custom method
  async findByEmailOrMobileNumber(
    email: string,
    phoneNumber: string,
    select?: Partial<UserSelect>
  ) {
    return this.delegate.findFirst({
      where: { OR: [{ email }, { phoneNumber }] },
      select: {
        ...defaultSelect,
        ...select,
        userBranches: true,
      },
    })
  }

  async findByEmail(email: string) {
    return this.delegate.findUnique({
      where: { email },
      select: {
        ...defaultSelect,
        password: true,
        userBranches: {
          select: {
            userId: true,
            branchId: true,
          },
        },
      },
    })
  }
  async createBranchUser(userId: string, branchId: string) {
    return prisma.userBranch.create({
      data: {
        userId,
        branchId,
      },
    })
  }
  async findManyAndCount(args: any) {
    return super.findManyAndCount(args)
  }

  async transaction<T>(fn: (tx: Prisma.TransactionClient) => Promise<T>) {
    return prisma.$transaction(fn)
  }
}

export const userRepository = new UserRepository()
