import zodValidationHandler from '@/app/middleware/zodValidationHandler'
import express from 'express'
import permissionController from './permission.controller'
import { permissionValidation } from './permission.validation'
const router = express.Router()

router.post(
  '/',
  zodValidationHandler(permissionValidation.createPermissionSchema),
  permissionController.createPermission
)

router.patch(
  '/:id',
  zodValidationHandler(permissionValidation.updatePermissionSchema),
  permissionController.updatePermission
)

router.get('/', permissionController.getAllPermissions)

router.get('/:id', permissionController.getPermissionById)

router.delete('/:id', permissionController.deletePermission)

export const permissionRouter = router
