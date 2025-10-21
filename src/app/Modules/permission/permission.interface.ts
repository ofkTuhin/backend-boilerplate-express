export interface ICreatePermission {
  action: string
  module_id: string
}

export interface IPermission {
  id: string
  action: string
  module_id: string
  createdAt: Date
  updatedAt: Date
}

export interface IPermissionResponse {
  id: string
  action: string
  moduleId?: string
}

export interface IPermissionCreateDto {
  action: string
  moduleId?: string
}

export interface IPermissionUpdateDto {
  action?: string
  moduleId?: string
}

export interface ICreatePermissionResponse {
  message: string
  permission: IPermissionResponse
}

export interface IGetPermissionByIdResponse {
  permission: IPermissionResponse
}

export interface IUpdatePermissionResponse {
  message: string
  permission: IPermissionResponse
}

export interface IDeletePermissionResponse {
  message: string
}

export interface IGetAllPermissionsResponse {
  permissions: IPermissionResponse[]
}
