import { NextFunction, Request, Response } from 'express'
import httpStatus from 'http-status'
import ApiError from '@/errors/ApiError'

const checkBranch = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { branchIds } = req.user || {}

    const { branchId } = req.params

    if (!branchIds.includes(branchId)) {
      throw new ApiError(httpStatus.FORBIDDEN, 'Forbidden: No access to this branch')
    }

    next()
  } catch (error) {
    console.error(error)
    next(error)
  }
}

export default checkBranch
