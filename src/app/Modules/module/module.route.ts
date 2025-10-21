import zodValidationHandler from '@/app/middleware/zodValidationHandler'
import express from 'express'
import moduleController from './module.controller'
import { moduleValidation } from './module.validation'
const router = express.Router()

router.post(
  '/',
  zodValidationHandler(moduleValidation.createModuleSchema),
  moduleController.createModule
)

router.patch(
  '/:id',
  zodValidationHandler(moduleValidation.updateModuleSchema),
  moduleController.updateModule
)

router.get('/', moduleController.getAllModules)

router.get('/:id', moduleController.getModuleById)

router.delete('/:id', moduleController.deleteModule)

export const moduleRouter = router
