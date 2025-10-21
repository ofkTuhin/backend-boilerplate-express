import ApiError from '@/errors/ApiError'

import { CreateModuleDto, UpdateModuleDto } from './module.dto'
import {
  ICreateModuleResponse,
  IDeleteModuleResponse,
  IGetAllModulesResponse,
  IGetModuleByIdResponse,
  IUpdateModuleResponse,
} from './module.interface'
import { moduleRepository } from './module.repository'

const createModule = async (moduleData: CreateModuleDto): Promise<ICreateModuleResponse> => {
  const { name, status } = moduleData
  const moduleExists = await moduleRepository.findByName(name)
  if (moduleExists) {
    throw new ApiError(400, 'Module with this name already exists')
  }
  const createdModule = await moduleRepository.create({
    data: { name, status },
  })
  if (!createdModule) {
    throw new ApiError(400, 'Module not created')
  }
  return {
    message: 'Module created successfully',
    module: createdModule,
  }
}

const getAllModules = async (): Promise<IGetAllModulesResponse> => {
  const modules = await moduleRepository.findAllWithPermissions()
  return { modules }
}

const getModuleById = async (moduleId: string): Promise<IGetModuleByIdResponse> => {
  const module = await moduleRepository.findById({ where: { id: moduleId } })
  if (!module) {
    throw new ApiError(404, 'Module not found')
  }
  return { module }
}

const updateModule = async (
  moduleId: string,
  moduleData: UpdateModuleDto
): Promise<IUpdateModuleResponse> => {
  const isModuleExist = await moduleRepository.findById({ where: { id: moduleId } })
  if (!isModuleExist) {
    throw new ApiError(404, 'Module not found')
  }
  const updatedModule = await moduleRepository.update({
    where: { id: moduleId },
    data: moduleData,
  })
  return {
    message: 'Module updated successfully',
    module: updatedModule,
  }
}

const deleteModule = async (moduleId: string): Promise<IDeleteModuleResponse> => {
  const isModuleExist = await moduleRepository.findById({ where: { id: moduleId } })

  if (!isModuleExist) {
    throw new ApiError(404, 'Module not found')
  }
  await moduleRepository.delete({
    where: { id: moduleId },
  })
  return {
    message: 'Module deleted successfully',
  }
}

export const moduleService = {
  createModule,
  getModuleById,
  updateModule,
  deleteModule,
  getAllModules,
}
