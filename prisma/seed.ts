/* eslint-disable no-console */
import * as bcrypt from 'bcrypt'
import { PrismaClient, UserType } from '../generated/prisma'
import {
  ModuleInput,
  modulesToCreate,
  staffRolePermissions,
  superAdminRolePermissions,
} from './config'

const prisma = new PrismaClient()

// -------------------
// 1️⃣ Create Modules + Permissions
// -------------------

type ModuleWithPermissions = {
  id: string
  name: string
  status: boolean
  isDeleted: boolean
  createdBy: string | null
  createdAt: Date
  updatedAt: Date | null
  deletedAt: Date | null
  permissions: { id: string; action: string }[]
}

const createModulesWithPermissions = async (
  modules: ModuleInput[]
): Promise<ModuleWithPermissions[]> => {
  console.log('Creating modules and permissions...')
  const results: ModuleWithPermissions[] = []

  for (const module of modules) {
    const existingModule = await prisma.module.findFirst({
      where: { name: module.name },
      include: { permissions: true },
    })

    if (existingModule) {
      results.push(existingModule as ModuleWithPermissions)
      continue
    }

    const newModule = await prisma.module.create({
      data: {
        name: module.name,
        permissions: { create: module.permissions.map(action => ({ action })) },
      },
      include: { permissions: true },
    })

    results.push(newModule as ModuleWithPermissions)
  }

  return results
}

// -------------------
// 2️⃣ Generic Role Creator
// -------------------

type RoleInput = {
  name: string
  description: string
  permissions: {
    moduleName: string
    actions: string[]
  }[]
}

const createRoleWithCustomPermissions = async (role: RoleInput) => {
  console.log(`Creating role: ${role.name}...`)
  const existingRole = await prisma.role.findFirst({
    where: { name: role.name },
    include: { rolePermissions: true },
  })
  if (existingRole) return existingRole

  const permissionIds: string[] = []

  for (const perm of role.permissions) {
    const module = await prisma.module.findFirst({
      where: { name: perm.moduleName },
      include: { permissions: true },
    })

    if (!module) {
      console.warn(`Module "${perm.moduleName}" not found. Skipping...`)
      continue
    }

    const allowedPermissions = module.permissions
      .filter(p => perm.actions.includes(p.action))
      .map(p => p.id)

    permissionIds.push(...allowedPermissions)
  }

  return await prisma.role.create({
    data: {
      name: role.name,
      description: role.description,
      rolePermissions: {
        create: permissionIds.map(pid => ({ permission: { connect: { id: pid } } })),
      },
    },
    include: { rolePermissions: { include: { permission: true } } },
  })
}

// -------------------
// 3️⃣ Create Users
// -------------------

const createUserWithRole = async ({
  email,
  firstName,
  lastName,
  password,
  roleId,
  userType = 'USER',
}: {
  email: string
  firstName: string
  lastName: string
  password: string
  roleId: string
  userType: UserType
}) => {
  try {
    console.log(`Creating user: ${email}...`)
    const existingUser = await prisma.user.findFirst({
      where: { email },
      include: { role: true },
    })
    if (existingUser) return existingUser

    const hashedPassword = await bcrypt.hash(password, 10)

    return await prisma.user.create({
      data: {
        email,
        firstName,
        lastName,
        password: hashedPassword,
        role: { connect: { id: roleId } },
        userType,
      },
      include: { role: true },
    })
  } catch (error) {
    console.log(`Error creating user: ${email}`, error)
  }
}

// -------------------
// 4️⃣ Main Seed Function
// -------------------

const main = async () => {
  // 1️⃣ Create Modules
  const createdModules = await createModulesWithPermissions(modulesToCreate)

  // 2️⃣ Define roles
  const rolesToCreate: RoleInput[] = [
    {
      name: 'Super Admin',
      description: 'Administrator with full access',
      permissions: superAdminRolePermissions,
    },

    {
      name: 'Staff',
      description: 'Store Staff Role',
      permissions: staffRolePermissions,
    },
  ]

  // 3️⃣ Create roles
  const createdRoles: Awaited<ReturnType<typeof createRoleWithCustomPermissions>>[] = []
  for (const role of rolesToCreate) {
    const createdRole = await createRoleWithCustomPermissions(role)
    createdRoles.push(createdRole)
  }

  // 4️⃣ Create users for roles
  await createUserWithRole({
    email: 'superadmin@test.com',
    firstName: 'Super',
    lastName: 'Admin',
    password: '12345678',
    roleId: createdRoles.find(r => r.name === 'Super Admin')!.id,
    userType: 'SUPER_ADMIN',
  })

  // await createProductCategory(categoriesToCreate)
}

// -------------------
main()
  .catch(e => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
