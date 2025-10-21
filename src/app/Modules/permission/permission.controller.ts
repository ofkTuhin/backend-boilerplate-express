import catchAsync from '@/shared/catchAsync'
import sendResponse from '@/shared/sendResponse'
import { Request, Response } from 'express'
import httpStatus from 'http-status'
import { permissionService } from './permission.service'

const createPermission = catchAsync(async (req: Request, res: Response) => {
  const permissionData = req.body
  const result = await permissionService.createPermission(permissionData)
  sendResponse(res, {
    statusCode: httpStatus.CREATED,
    success: true,
    message: result.message,
    data: result.permission,
  })
})

const getAllPermissions = catchAsync(async (req: Request, res: Response) => {
  const result = await permissionService.getAllPermissions()

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Permissions retrieved successfully',
    data: result,
  })
})

const getPermissionById = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params
  const result = await permissionService.getPermissionById(id)
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Permission retrieved successfully',
    data: result,
  })
})

const updatePermission = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params
  const permissionData = req.body
  const result = await permissionService.updatePermission(id, permissionData)
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: result.message,
    data: result.permission,
  })
})

const deletePermission = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params
  const result = await permissionService.deletePermission(id)
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: result.message,
  })
})

const permissionController = {
  createPermission,
  getPermissionById,
  updatePermission,
  deletePermission,
  getAllPermissions,
}

export default permissionController
