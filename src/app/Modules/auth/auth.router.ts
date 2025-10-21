import express from 'express'

import checkAuth from '@/app/middleware/checkAuth'
import zodValidationHandler from '@/app/middleware/zodValidationHandler'

import { authController } from './auth.controller'
import { loginValidation } from './auth.validation'
const router = express.Router()

router.post('/check-user', authController.getUserEmailAndPassword)

router.post('/set-password', authController.setPassword)

router.post('/login', zodValidationHandler(loginValidation.loginUser), authController.loginUser)

router.get(
  '/access-token',
  // zodValidationHandler(loginValidation.getAccessToken),
  authController.getAccessToken
)

router.get('/user', checkAuth(), authController.getLoggedInUser)

router.post('/forgot-password', authController.forgotPassword)

router.post('/validate-otp', authController.validateOTPAndGenerateToken)

router.patch('/reset-password', authController.resetPassword)

router.post('/resend-otp', authController.resendOtp)

router.post('/logout', authController.logout)

export const authRouter = router
