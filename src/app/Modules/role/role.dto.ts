import { TCreateRoleValidation, TUpdateRoleValidation } from './role.validation'

export type CreateRoleDto = TCreateRoleValidation & {
  companyId?: string
  branchId?: string
}

export type UpdateRoleDto = TUpdateRoleValidation & {
  companyId?: string
  branchId?: string
}
