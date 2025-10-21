import catchAsync from '@/shared/catchAsync'
import sendResponse from '@/shared/sendResponse'
import { Request, Response } from 'express'
import httpStatus from 'http-status'
import { moduleService } from './module.service'

const createModule = catchAsync(async (req: Request, res: Response) => {
  const moduleData = req.body
  const result = await moduleService.createModule(moduleData)
  sendResponse(res, {
    statusCode: httpStatus.CREATED,
    success: true,
    message: result.message,
    data: result.module,
  })
})

const getAllModules = catchAsync(async (req: Request, res: Response) => {
  const result = await moduleService.getAllModules()

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Modules retrieved successfully',
    data: result,
  })
})

const getModuleById = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params
  const result = await moduleService.getModuleById(id)
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Module retrieved successfully',
    data: result,
  })
})

const updateModule = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params
  const moduleData = req.body
  const result = await moduleService.updateModule(id, moduleData)
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: result.message,
    data: result.module,
  })
})

const deleteModule = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params
  const result = await moduleService.deleteModule(id)
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: result.message,
  })
})

const moduleController = {
  createModule,
  getModuleById,
  updateModule,
  deleteModule,
  getAllModules,
}

export default moduleController
