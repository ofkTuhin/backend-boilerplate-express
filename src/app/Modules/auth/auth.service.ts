import config from '@/config'
import ApiError from '@/errors/ApiError'
import { jwtHelpers } from '@/helper/jwtHelpers'
import { comparePassword, hashPassword } from '@/shared/bcrypt'
import prisma from '@/shared/prisma'
import httpStatus from 'http-status'
import * as jwt from 'jsonwebtoken'
import { Secret } from 'jsonwebtoken'

import { sendOTPEmail } from '@/shared/email'
import { generateOTP } from '@/shared/generateOtp'
import { IUserResponse } from '../users/user.interface'
import { userRepository } from '../users/user.repository'
import { ILoginDto } from './auth.dto'
import { ILoginResponse, IRefreshTokenAccess } from './auth.interface'
import { authRepository } from './auth.repository'
import { AUTH_CONSTANTS } from './auth.const'

const checkUserEmailAndPassword = async (email: string) => {
  const user = await userRepository.findByEmail(email)
  if (!user) {
    throw new ApiError(httpStatus.NOT_FOUND, 'User not found')
  }

  if (!user.password) {
    await authRepository.deleteOtp(email)
    await sendOTP(email)
  }

  return {
    isPassword: !!user.password,
  }
}

const loginUser = async (payload: ILoginDto) => {
  const { email, password, phoneNumber, deviceMeta } = payload

  const user = await userRepository.findByEmailOrMobileNumber(email || '', phoneNumber || '', {
    password: true,
    status: true,
  })

  if (!user) {
    throw new ApiError(httpStatus.NOT_FOUND, 'User not found')
  }

  if (user.status === false) {
    throw new ApiError(httpStatus.UNAUTHORIZED, 'Your account has been disabled')
  }

  if (user.password && !(await comparePassword(password, user.password))) {
    throw new ApiError(httpStatus.UNAUTHORIZED, 'Password in incorrect')
  }

  const jwtPayload = {
    userId: user.id,
    roleId: user.roleId,
    companyId: user.companyId,
    branchIds: user.userBranches.map(branch => branch.branchId),
  }

  const accessToken = jwtHelpers.createToken(
    jwtPayload,
    config.jwt.secret as Secret,
    String(config.jwt.expires_in) as string
  )
  const refreshToken = jwtHelpers.createToken(
    jwtPayload,
    config.jwt.refresh_secret as Secret,
    String(config.jwt.refresh_expires_in) as string
  )

  const deviceMetaArray = deviceMeta
    ? Object.entries(deviceMeta).map(([key, value]) => ({
        key,
        value: String(value),
      }))
    : []

  if (deviceMetaArray.length > 0) {
    prisma.userDeviceMeta.createMany({
      data: deviceMetaArray.map(meta => ({
        userId: user.id,
        key: meta.key,
        value: meta.value,
      })),
      skipDuplicates: true, // Avoid duplicate entries
    })
  }

  return {
    message: 'Login successful',
    accessToken,
    email: user.email,
    firstName: user.firstName!,
    lastName: user.lastName!,
    id: user.id,
    refreshToken,
  }
}

const getAccessToken = async (token: string): Promise<IRefreshTokenAccess> => {
  let verifiedToken
  try {
    verifiedToken = jwtHelpers.verifyToken(token, config.jwt.refresh_secret as Secret)
  } catch (err) {
    console.error(err)
    throw new ApiError(httpStatus.FORBIDDEN, 'Invalid Refresh Token')
  }

  const { userId } = verifiedToken
  const isUserExist = await userRepository.findById({
    where: {
      id: userId,
    },
    include: {
      userBranches: {
        select: {
          userId: true,
          branchId: true,
        },
      },
    },
  })
  if (!isUserExist) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'User not found')
  }

  const jwtPayload = {
    userId: isUserExist.id,
    roleId: isUserExist.roleId,
    companyId: isUserExist.companyId,
    branchIds: isUserExist.userBranches.map((branch: any) => branch.branchId),
  }
  const newAccessToken = jwtHelpers.createToken(
    jwtPayload,
    config.jwt.secret as Secret,
    String(config.jwt.expires_in) as string
  )
  return {
    accessToken: newAccessToken,
  }
}

const getLoggedInUser = async (id: string) => {
  const user = await prisma.user.findUnique({
    where: { id },
    include: {
      role: {
        include: {
          rolePermissions: {
            include: {
              permission: {
                include: {
                  module: true,
                },
              },
            },
          },
        },
      },
    },
  })

  if (!user) {
    throw new Error('User not found')
  }

  const permissions: Record<string, Record<string, boolean>> = {}

  for (const rp of user.role.rolePermissions) {
    const moduleName = rp.permission.module.name.toLowerCase() // e.g.
    const action = rp.permission.action.toLowerCase() // e.g. "create"

    if (!permissions[moduleName]) {
      permissions[moduleName] = {}
    }

    permissions[moduleName][action] = true
  }

  return {
    firstName: user.firstName,
    lastName: user.lastName,
    countryCode: user.countryCode,
    phoneNumber: user.phoneNumber,
    avatar: user.avatar,
    email: user.email,
    role: user.role.name,

    userType: user.userType,
    permissions,
  }
}
export const forgotPassword = async (email: string): Promise<Omit<IUserResponse, 'password'>> => {
  const user = await userRepository.findByEmail(email)

  if (!user) {
    throw new ApiError(httpStatus.NOT_FOUND, 'User not found')
  }

  await sendOTP(email)

  return user as unknown as Omit<IUserResponse, 'password'>
}

/**
 * Validates OTP and returns a temporary token for password reset
 * @param email - User's email address
 * @param otp - OTP to validate
 * @returns Temporary JWT token for password reset
 */

export const validateOTPAndGenerateToken = async (
  email: string,
  otp: string,
  purpose: string
): Promise<string> => {
  const user = await userRepository.findByEmail(email)

  if (!user) {
    throw new ApiError(httpStatus.NOT_FOUND, 'User not found')
  }

  const otpData = await authRepository.findOtp(email)

  if (!otpData) {
    throw new ApiError(httpStatus.NOT_FOUND, 'OTP not found')
  }

  // check if otp code is expired
  if (otpData.expiresAt < new Date(Date.now() * 1000 * 60)) {
    throw new ApiError(httpStatus.UNPROCESSABLE_ENTITY, 'OTP is expired or already been used.')
  }
  //   check if otp code is correct
  if (otpData.otp !== otp) {
    throw new ApiError(httpStatus.UNPROCESSABLE_ENTITY, 'Invalid OTP')
  }

  await authRepository.deleteOtp(email)

  if (!process.env.JWT_SECRET) {
    throw new ApiError(httpStatus.INTERNAL_SERVER_ERROR, 'JWT secret not configured')
  }
  const token = jwtHelpers.createToken(
    {
      userId: user.id,
      roleId: user.roleId,
      email: user.email,
      purpose: purpose,
    },
    config.jwt.secret as Secret,
    '15m'
  )
  return token
}

const resendOtp = async (email: string): Promise<{ message: string }> => {
  const user = await authRepository.findByEmail(email)
  if (!user) {
    throw new ApiError(httpStatus.NOT_FOUND, 'User not found')
  }
  await authRepository.deleteOtp(email)

  await sendOTP(email)
  return {
    message: 'OTP sent successfully',
  }
}

export const setPassword = async (
  email: string,
  password: string,
  token: string
): Promise<ILoginResponse> => {
  const decoded = jwtHelpers.verifyToken(token, config.jwt.secret as Secret) as {
    email: string
    purpose: string
  }

  // Verify this token is specifically for password reset
  if (decoded.purpose !== AUTH_CONSTANTS.SET_PASSWORD_PURPOSE) {
    throw new ApiError(httpStatus.UNAUTHORIZED, 'Invalid token purpose')
  }

  const user = await userRepository.findByEmail(email)

  if (!user) {
    throw new ApiError(httpStatus.NOT_FOUND, 'User not found')
  }

  const hashedPassword = await hashPassword(password)

  const updatedUser = await userRepository.update({
    where: { id: user.id },
    data: { password: hashedPassword },
  })
  let login: ILoginResponse | undefined
  if (updatedUser) {
    login = await loginUser({ email: updatedUser.email, password })
  }

  return login!
}

/**
 * Resets user password using temporary token
 * @param password - New password
 * @param confirmPassword - Confirm password
 * @param token - Temporary JWT token from OTP validation
 * @returns User data without password
 */
export const resetPassword = async (
  password: string,
  confirmPassword: string,
  token: string
): Promise<Omit<IUserResponse, 'password'>> => {
  try {
    if (!process.env.JWT_SECRET) {
      throw new ApiError(httpStatus.INTERNAL_SERVER_ERROR, 'JWT secret not configured')
    }

    const decoded = jwtHelpers.verifyToken(token, config.jwt.secret as Secret) as {
      email: string
      purpose: string
    }

    if (decoded.purpose !== AUTH_CONSTANTS.RESET_PASSWORD_PURPOSE) {
      throw new ApiError(httpStatus.UNAUTHORIZED, 'Invalid token purpose')
    }

    const user = await userRepository.findByEmail(decoded.email)

    if (!user) {
      throw new ApiError(httpStatus.NOT_FOUND, 'User not found')
    }

    if (password !== confirmPassword) {
      throw new ApiError(httpStatus.BAD_REQUEST, 'Passwords do not match')
    }

    const hashedPassword = await hashPassword(password)

    const updatedUser = await userRepository.update({
      where: { id: user.id },
      data: { password: hashedPassword },
    })

    return updatedUser as unknown as Omit<IUserResponse, 'password'>
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) {
      throw new ApiError(httpStatus.UNAUTHORIZED, 'Invalid token')
    }
    if (error instanceof jwt.TokenExpiredError) {
      throw new ApiError(httpStatus.UNAUTHORIZED, 'Token expired')
    }
    throw error
  }
}

export const sendOTP = async (
  email?: string | null,
  phoneNumber?: string | null
): Promise<void> => {
  const otp = generateOTP()
  const createOtp = await authRepository.createOtp(email!, otp)

  if (createOtp) {
    await sendOTPEmail(createOtp.email!, createOtp.otp)
  } else if (phoneNumber) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Phone number is not supported yet')
  } else {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Either email or mobile number is required')
  }
}
const logout = async (userId: string): Promise<{ message: string }> => {
  await prisma.userDeviceMeta.deleteMany({
    where: { userId },
  })

  // No server-side token invalidation for stateless JWT, just clear cookies on client
  return { message: 'Logout successful' }
}

export const authService = {
  loginUser,
  getAccessToken,
  getLoggedInUser,
  validateOTPAndGenerateToken,
  resetPassword,
  forgotPassword,
  checkUserEmailAndPassword,
  setPassword,
  resendOtp,
  logout,
}
