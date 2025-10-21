export interface IPermissionResponse {
  id: string
  action: string
  moduleId?: string
}

export interface IModuleResponse {
  id: string
  name: string
  status: boolean
  permissions: IPermissionResponse[]
}

export interface IFindByNameResponse {
  success: boolean
  message?: string
  data: IModuleResponse
}

export interface IFindAllResponse {
  success: boolean
  message?: string
  data: IModuleResponse[]
}

// Service response types
export interface ICreateModuleResponse {
  message: string
  module: IModuleResponse
}

export interface IGetModuleByIdResponse {
  module: IModuleResponse
}

export interface IUpdateModuleResponse {
  message: string
  module: IModuleResponse
}

export interface IDeleteModuleResponse {
  message: string
}

export interface IGetAllModulesResponse {
  modules: IModuleResponse[]
}
