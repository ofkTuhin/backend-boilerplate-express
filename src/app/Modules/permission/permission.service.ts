import ApiError from '@/errors/ApiError'
import { CreatePermissionDto, UpdatePermissionDto } from './permission.dto'
import {
  ICreatePermissionResponse,
  IDeletePermissionResponse,
  IGetAllPermissionsResponse,
  IGetPermissionByIdResponse,
  IUpdatePermissionResponse,
} from './permission.interface'
import { permissionRepository } from './permission.repository'

const createPermission = async (
  permissionData: CreatePermissionDto
): Promise<ICreatePermissionResponse> => {
  const { action, moduleId } = permissionData

  const permissionExists = await permissionRepository.findByActionAndModuleId(action, moduleId)

  if (permissionExists) {
    throw new ApiError(400, 'Permission with this action already exists')
  }
  const createdPermission = await permissionRepository.create({
    data: { action, moduleId },
  })
  if (!createdPermission) {
    throw new ApiError(400, 'Permission not created')
  }
  return {
    message: 'Permission created successfully',
    permission: createdPermission,
  }
}

const getAllPermissions = async (): Promise<IGetAllPermissionsResponse> => {
  const permissions = await permissionRepository.findAllWithModule()
  return { permissions }
}

const getPermissionById = async (permissionId: string): Promise<IGetPermissionByIdResponse> => {
  const permission = await permissionRepository.findById({ where: { id: permissionId } })
  if (!permission) {
    throw new ApiError(404, 'Permission not found')
  }
  return { permission }
}

const updatePermission = async (
  permissionId: string,
  permissionData: UpdatePermissionDto
): Promise<IUpdatePermissionResponse> => {
  const isPermissionExist = await permissionRepository.findById({ where: { id: permissionId } })

  if (!isPermissionExist) {
    throw new ApiError(404, 'Permission not found')
  }
  const updatedPermission = await permissionRepository.update({
    where: { id: permissionId },
    data: permissionData,
  })
  return {
    message: 'Permission updated successfully',
    permission: updatedPermission,
  }
}

const deletePermission = async (permissionId: string): Promise<IDeletePermissionResponse> => {
  const isPermissionExist = await permissionRepository.findById({ where: { id: permissionId } })

  if (!isPermissionExist) {
    throw new ApiError(404, 'Permission not found')
  }
  await permissionRepository.delete({
    where: { id: permissionId },
  })
  return {
    message: 'Permission deleted successfully',
  }
}

export const permissionService = {
  createPermission,
  getPermissionById,
  updatePermission,
  deletePermission,
  getAllPermissions,
}
