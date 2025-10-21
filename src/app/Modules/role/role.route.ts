import zodValidationHandler from '@/app/middleware/zodValidationHandler'
import { Router } from 'express'
import { roleController } from './role.controller'
import { roleValidation } from './role.validation'
import checkAuth from '@/app/middleware/checkAuth'

const router = Router()

router.post(
  '/',

  zodValidationHandler(roleValidation.createRoleSchema),
  roleController.createRole
)

router.get('/', checkAuth(), roleController.getAllRoles)

router.get('/:id', checkAuth(), roleController.getRoleById)

router.patch(
  '/:id',

  zodValidationHandler(roleValidation.updateRoleSchema),
  roleController.updateRole
)

router.delete('/:id', roleController.deleteRole)

export const roleRoute = router
