import prisma from '@/shared/prisma'
import { Prisma, PrismaClient } from 'generated/prisma'
import { BaseRepository } from '../baseRepository/baseRepository'

export class RoleRepository extends BaseRepository<Prisma.RoleDelegate> {
  constructor() {
    super(prisma.role)
  }

  async findByName(name: string, tx: PrismaClient | Prisma.TransactionClient = prisma) {
    return tx.role.findFirst({
      where: { name },
      select: {
        id: true,
        name: true,
        description: true,
        status: true,
        companyId: true,
        branchId: true,
      },
    })
  }
}

export const roleRepository = new RoleRepository()
