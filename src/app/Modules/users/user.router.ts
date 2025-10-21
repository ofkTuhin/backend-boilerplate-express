import checkAuth from '@/app/middleware/checkAuth'
import zodValidationHandler from '@/app/middleware/zodValidationHandler'
import { paramsSchema } from '@/shared/paramsValidation'
import express from 'express'
import { userController } from './user.controller'
import { userValidation } from './user.validation'
import { upload } from '@/app/middleware/uploadImage'
import { parseFormDataFields } from '@/app/middleware/parseFormData'

const router = express.Router()

router.post(
  '/',
  checkAuth('User', 'create'),
  zodValidationHandler(userValidation.createUserSchema),
  userController.createUserController
)

router.get('/', checkAuth(), userController.getAllUsers)

router.get('/:id', checkAuth(), userController.getUserById)

router.patch(
  '/',
  checkAuth(),
  upload.single('avatar'),
  parseFormDataFields,
  zodValidationHandler(userValidation.updateUserSchema),
  userController.updateUser
)

router.patch(
  '/:userId',
  checkAuth(),
  upload.single('avatar'),
  parseFormDataFields,
  zodValidationHandler(userValidation.updateUserSchema),
  userController.updateUser
)

router.patch('/change-password', checkAuth(), userController.changePassword)

router.delete('/:id', checkAuth(), zodValidationHandler(paramsSchema), userController.deleteUser)

router.patch('/soft-delete/:id', userController.userSoftDelete)
router.patch('/retain/:id', userController.retainUser)
router.patch('/status/:id', userController.updateUserStatus)

export const userRouter = router
