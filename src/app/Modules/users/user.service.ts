import { paginationHelpers } from '@/helper/paginationHelper'
import { comparePassword, hashPassword } from '@/shared/bcrypt'
import { IPaginationOptions } from '@/types/pagination'
import { TUserFilterOptions } from './user.interface'
import { userRepository } from './user.repository'
import { CreateUserDto, UpdateUserDto } from './user.dto'
import { UserType, Prisma } from 'generated/prisma'
import ApiError from '@/errors/ApiError'
import httpStatus from 'http-status'
import prisma from '@/shared/prisma'

const createUser = async (userData: CreateUserDto) => {
  const { password, userMeta, branchIds, ...userCreateData } = userData

  // Check if user already exists
  const isUserExists = await userRepository.findByEmailOrMobileNumber(
    userCreateData.email,
    userCreateData.phoneNumber ?? ''
  )
  if (isUserExists) {
    throw new Error('User already exists with this email or phone')
  }

  // Format userMeta into [{ key, value }]
  const userMetaArray = userMeta
    ? Object.entries(userMeta).map(([key, value]) => ({
        key,
        value: String(value),
      }))
    : []

  // ✅ Create user and link branches in one query
  const user = await userRepository.create({
    data: {
      ...userCreateData,
      userType: userCreateData.userType ? (userCreateData.userType as any) : undefined,
      userMeta: {
        create: userMetaArray,
      },
      ...(branchIds?.length
        ? {
            userBranches: {
              create: branchIds.map(branchId => ({ branchId })),
            },
          }
        : {}),
    },
    include: {
      userMeta: true,
      userBranches: true,
    },
  })

  if (!user) {
    throw new Error('Failed to create user')
  }

  return user
}

const buildUserWhereClause = (
  filterOptions: TUserFilterOptions,
  companyId?: string,
  branchIds?: string[]
) => {
  const where: any = {}
  const { searchTerm, userType, role } = filterOptions

  if (searchTerm) {
    where.OR = [
      { email: { contains: searchTerm, mode: 'insensitive' } },
      { firstName: { contains: searchTerm, mode: 'insensitive' } },
      { lastName: { contains: searchTerm, mode: 'insensitive' } },
    ]
  }

  if (companyId) {
    where.companyId = companyId
  }

  if (branchIds && branchIds.length > 0) {
    where.userBranches = {
      some: {
        branchId: { in: branchIds },
      },
    }
  }

  if (role) {
    where.role = {
      name: { contains: role, mode: 'insensitive' },
    }
  }
  return where
}

const getAllUsers = async ({
  paginationOptions,
  filterOptions,
  companyId,
  branchIds,
}: {
  paginationOptions: IPaginationOptions
  filterOptions: TUserFilterOptions
  companyId?: string
  branchIds?: string[]
}) => {
  const { page, limit, sortBy, sortOrder, skip } =
    paginationHelpers.calculatePagination(paginationOptions)
  const where = buildUserWhereClause(filterOptions, companyId, branchIds)

  const [users, total] = await userRepository.findManyAndCount({
    where: {
      ...where,
      userType: { not: 'VENDOR' },
      isDeleted: false,
    },
    skip: skip!,
    take: limit,
    orderBy: {
      [sortBy!]: sortOrder,
    },
    select: {
      id: true,
      email: true,
      firstName: true,
      lastName: true,
      phoneNumber: true,
      status: true,
      userType: true,
      userMeta: true,
      role: {
        select: {
          name: true,
        },
      },
    },
  })

  const totalPages = Math.ceil(total / limit!)

  return {
    users,
    meta: {
      page,
      limit,
      total,
      totalPages,
      hasNextPage: page! < totalPages,
      hasPrevPage: page! > 1,
    },
  }
}

const getUserById = async (id: string) => {
  const user = await userRepository.findById({
    where: { id },
    select: {
      id: true,
      email: true,
      firstName: true,
      lastName: true,
      phoneNumber: true,
      status: true,
      userType: true,
      userMeta: true,
      role: {
        select: {
          id: true,
          name: true,
        },
      },
    },
  })

  if (!user) {
    throw new Error('User not found')
  }

  return user
}

const updateUserMeta = async (tx: any, userId: string, userMeta: Record<string, any>) => {
  const metaEntries = Object.entries(userMeta)
  await Promise.all(
    metaEntries.map(async ([key, value]) => {
      const existingMeta = await tx.userMeta.findFirst({
        where: { userId, key },
      })
      if (existingMeta) {
        await tx.userMeta.update({
          where: { id: existingMeta.id },
          data: { value: String(value) },
        })
      } else {
        await tx.userMeta.create({
          data: { userId, key, value: String(value) },
        })
      }
    })
  )
}

const updateUser = async (id: string, userData?: UpdateUserDto) => {
  const { userMeta, companyId, userType, branchIds, ...rest } = userData ?? {}

  const cleanUserData = Object.fromEntries(
    Object.entries(rest).filter(([_, v]) => v !== undefined)
  ) as Omit<Prisma.UserUpdateInput, 'userMeta'>

  if (userType) {
    cleanUserData.userType = userType as UserType
  }

  const result = await userRepository.transaction(async tx => {
    const user = await tx.user.update({
      where: { id },
      data: {
        ...cleanUserData,
        userBranches: {
          deleteMany: {},
          ...(branchIds && branchIds.length > 0
            ? {
                create: branchIds.map(branchId => ({ branchId })),
              }
            : {}),
        },
      },
    })

    if (!user) {
      throw new Error('Failed to update user')
    }

    if (userMeta && typeof userMeta === 'object') {
      await updateUserMeta(tx, id, userMeta)
    }

    return tx.user.findUnique({
      where: { id },
      include: { userMeta: true },
    })
  })

  return {
    user: result,
    message: 'User updated successfully',
  }
}

const changePassword = async (
  id: string,
  payload: {
    newPassword: string
    oldPassword: string
  }
) => {
  const { newPassword, oldPassword } = payload

  const userExists = await userRepository.findById({ where: { id } })

  if (!userExists) {
    throw new Error('User not found')
  }

  if (userExists.password && !(await comparePassword(oldPassword, userExists.password))) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Password is incorrect')
  }

  const hashedPassword = await hashPassword(newPassword)

  const user = await userRepository.update({
    where: { id },
    data: { password: hashedPassword },
  })

  if (!user) {
    throw new Error('Failed to change password')
  }

  return {
    user,
    message: 'Password changed successfully',
  }
}

const deleteUser = async (id: string) => {
  const user = await userRepository.delete({
    where: { id },
  })

  if (!user) {
    throw new Error('Failed to delete user')
  }

  return {
    user,
    message: 'User deleted successfully',
  }
}

const userSoftDelete = async (id: string) => {
  const user = await userRepository.softDelete({
    where: { id },
    data: {},
  })
  if (!user) throw new ApiError(400, 'User not found or delete failed')
  return { message: 'User soft-deleted successfully' }
}

const retainUser = async (id: string) => {
  const user = await userRepository.restore({
    where: { id },
    data: { isDeleted: false },
  })
  if (!user) throw new ApiError(404, 'User not found or restore failed')
  return { message: 'User restored successfully' }
}

const updateUserStatus = async (id: string, status: boolean) => {
  const user = await userRepository.update({
    where: { id },
    data: { status },
  })
  if (!user) throw new ApiError(404, 'User not found or status update failed')
  return { user, message: 'User status updated successfully' }
}

export const userService = {
  createUser,
  getAllUsers,
  updateUser,
  deleteUser,
  getUserById,
  userSoftDelete,
  retainUser,
  updateUserStatus,
  changePassword,
}
