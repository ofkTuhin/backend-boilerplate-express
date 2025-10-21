import { IModuleResponse } from '../module/module.interface'

export interface IRoleResponse {
  id: string
  name: string
  description?: string
  status: boolean
  companyId?: string
  branchId?: string
  rolePermissions: {
    permissionId: string
    roleId: string
  }[]
}

export interface ICreateRoleResponse {
  message: string
  role: IRoleResponse
}

export interface IGetRoleByIdResponse {
  role: IRoleResponse
}

export interface IUpdateRoleResponse {
  message: string
  role: IRoleResponse
}

export interface IDeleteRoleResponse {
  message: string
}

export interface IGetAllRolesResponse {
  roles: IRoleResponse[]
}

export interface RolePermission {
  id: string
  roleId: string
  permissionId: string
}

export interface IAllRoleDetails {
  id: string
  name: string
  status: boolean
  rolePermissions: RolePermission[]
}

export interface IRoleModuleDetails {
  id: string
  name: string
  status: boolean
  description: string
  module: IModuleResponse[]
}
