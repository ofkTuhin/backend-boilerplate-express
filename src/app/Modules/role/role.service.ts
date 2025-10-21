import ApiError from '@/errors/ApiError'
import prisma from '@/shared/prisma'
import { CreateRoleDto, UpdateRoleDto } from './role.dto'
import {
  ICreateRoleResponse,
  IDeleteRoleResponse,
  IGetAllRolesResponse,
  IRoleModuleDetails,
  IUpdateRoleResponse,
} from './role.interface'
import { roleRepository } from './role.repository'

const createRole = async (roleData: CreateRoleDto): Promise<ICreateRoleResponse> => {
  const { name, description, status = true, companyId, branchId, permissionIds = [] } = roleData

  // Check if role already exists
  const roleExists = await roleRepository.findByName(name)
  if (roleExists) {
    throw new ApiError(400, 'Role with this name already exists')
  }

  // Create role and rolePermissions in a single transaction
  const createdRole = await prisma.$transaction(async tx => {
    return tx.role.create({
      data: {
        name,
        description,
        status,
        companyId,
        branchId,
        // Nested write for permissions if any
        rolePermissions: permissionIds.length
          ? {
              create: permissionIds.map(permissionId => ({
                permissionId,
              })),
            }
          : undefined,
      },
      select: {
        id: true,
        name: true,
        status: true,
        rolePermissions: {
          select: {
            permissionId: true,
            roleId: true,
          },
        },
      },
    })
  })

  return {
    message: 'Role created successfully',
    role: createdRole,
  }
}

const getAllRoles = async (roleId: string): Promise<IGetAllRolesResponse> => {
  const role = await roleRepository.findById({
    where: { id: roleId },
    select: { name: true },
  })

  if (!role) {
    throw new ApiError(404, 'Role not found')
  }

  if (role.name === 'Super Admin') {
    const roles = await roleRepository.findAll({
      where: { NOT: { OR: [{ name: 'Super Admin' }, { name: 'Vendor' }] } },
      include: { rolePermissions: true },
    })
    return { roles }
  } else {
    const roles = await roleRepository.findAll({
      where: {
        NOT: { OR: [{ name: 'Super Admin' }, { name: 'Company Admin' }, { name: 'Vendor' }] },
      },
      include: { rolePermissions: true },
    })
    return { roles }
  }
}

const getRoleById = async (roleId: string): Promise<IRoleModuleDetails> => {
  const role = await roleRepository.findById({
    where: { id: roleId },
    select: {
      id: true,
      name: true,
      description: true,
      status: true,
      rolePermissions: {
        select: {
          permission: {
            select: {
              id: true,
              action: true,
              moduleId: true,
              module: {
                select: {
                  id: true,
                  name: true,
                  status: true,
                },
              },
            },
          },
        },
      },
    },
  })
  if (!role) {
    throw new ApiError(404, 'Role not found')
  }
  const groupedModules: { [key: string]: any } = {}

  role?.rolePermissions.forEach(
    (rp: {
      permission: {
        id: string
        action: string
        module_id: string
        module: { id: string; name: string; status: boolean }
      }
    }) => {
      const { permission } = rp
      const { module } = permission

      if (!groupedModules[module.id]) {
        groupedModules[module.id] = {
          ...module,
          permissions: [],
        }
      }

      groupedModules[module.id].permissions.push({
        id: permission.id,
        action: permission.action,
        module_id: permission.module_id,
      })
    }
  )

  return {
    name: role?.name,
    description: role?.description,
    id: role?.id,
    status: role?.status,
    module: Object.values(groupedModules),
  }
}

const updateRole = async (
  roleId: string,
  roleData: UpdateRoleDto
): Promise<IUpdateRoleResponse> => {
  const isRoleExist = await roleRepository.findById({ where: { id: roleId } })

  if (!isRoleExist) {
    throw new ApiError(404, 'Role not found')
  }
  const updatedRole = await roleRepository.update({
    where: { id: roleId },
    data: roleData,
  })
  return {
    message: 'Role updated successfully',
    role: updatedRole,
  }
}

const deleteRole = async (roleId: string): Promise<IDeleteRoleResponse> => {
  const isRoleExist = await roleRepository.findById({ where: { id: roleId } })

  if (!isRoleExist) {
    throw new ApiError(404, 'Role not found')
  }

  await roleRepository.delete({
    where: { id: roleId },
  })
  return {
    message: 'Role deleted successfully',
  }
}

export const roleService = {
  createRole,
  getRoleById,
  updateRole,
  deleteRole,
  getAllRoles,
}
