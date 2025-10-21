import prisma from '@/shared/prisma'
import { Prisma } from 'generated/prisma'
import { BaseRepository } from '../baseRepository/baseRepository'

export class PermissionRepository extends BaseRepository<Prisma.PermissionDelegate> {
  constructor() {
    super(prisma.permission)
  }

  async findByActionAndModuleId(action: string, moduleId: string, tx = prisma) {
    return tx.permission.findFirst({
      where: { action, moduleId },
      select: { id: true, action: true, moduleId: true },
    })
  }

  async findAllWithModule(tx = prisma) {
    return tx.permission.findMany({
      include: {
        module: true,
      },
    })
  }
  async findByModuleId(moduleId: string, tx = prisma) {
    return tx.permission.findMany({
      where: { moduleId },
      include: {
        module: true,
      },
    })
  }
}

export const permissionRepository = new PermissionRepository()
