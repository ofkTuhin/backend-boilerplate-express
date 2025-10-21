import catchAsync from '@/shared/catchAsync'
import sendResponse from '@/shared/sendResponse'
import { Request, Response } from 'express'
import httpStatus from 'http-status'
import { roleService } from './role.service'

const createRole = catchAsync(async (req: Request, res: Response) => {
  const result = await roleService.createRole(req.body)

  sendResponse(res, {
    statusCode: httpStatus.CREATED,
    success: true,
    data: result.role,
    message: result.message,
  })
})

const getAllRoles = catchAsync(async (req: Request, res: Response) => {
  const { roleId } = req.user || {}

  const result = await roleService.getAllRoles(roleId)

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Roles retrieved successfully',
    data: result,
  })
})

const getRoleById = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params
  const result = await roleService.getRoleById(id)

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Role retrieved successfully',
    data: result,
  })
})

const updateRole = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params
  const roleData = req.body
  const result = await roleService.updateRole(id, roleData)
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: result.message,
    data: result.role,
  })
})

const deleteRole = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params
  const result = await roleService.deleteRole(id)
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: result.message,
  })
})

export const roleController = {
  createRole,
  getAllRoles,
  getRoleById,
  updateRole,
  deleteRole,
}
