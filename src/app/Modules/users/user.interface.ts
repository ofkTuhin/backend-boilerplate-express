import { UserType } from 'generated/prisma'

export type TUserFilterOptions = {
  searchTerm?: string
  userType?: UserType
  role?: string
}

export interface IUserMeta {
  key: string
  value: string
}

export interface IUserResponse {
  id: string
  email: string
  firstName?: string
  lastName?: string
  phoneNumber?: string
  status: boolean
  userType: UserType
  role: {
    name: string
  }
  userMeta?: IUserMeta[]
}
