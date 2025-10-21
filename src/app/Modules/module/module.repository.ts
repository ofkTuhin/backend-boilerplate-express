import prisma from '@/shared/prisma'
import { Prisma } from 'generated/prisma'

import { BaseRepository } from '../baseRepository/baseRepository'

export class ModuleRepository extends BaseRepository<Prisma.ModuleDelegate> {
  constructor() {
    super(prisma.module)
  }

  // Example custom method: find module by name
  async findByName(name: string, tx = prisma) {
    return tx.module.findUnique({
      where: { name },
      select: { id: true, name: true, status: true },
    })
  }

  // Example custom method: get all modules with permissions
  async findAllWithPermissions(tx = prisma) {
    return tx.module.findMany({
      include: {
        permissions: true,
      },
    })
  }
}

export const moduleRepository = new ModuleRepository()
