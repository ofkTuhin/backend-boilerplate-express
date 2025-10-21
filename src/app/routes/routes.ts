import express from 'express'

import { authRouter } from '../Modules/auth/auth.router'
import { moduleRouter } from '../Modules/module/module.route'
import { permissionRouter } from '../Modules/permission/permission.route'
import { roleRoute } from '../Modules/role/role.route'
import { userRouter } from '../Modules/users/user.router'

const router = express.Router()

const moduleRoutes = [
  {
    path: '/user',
    route: userRouter,
  },

  {
    path: '/auth',
    route: authRouter,
  },
  {
    path: '/module',
    route: moduleRouter,
  },
  {
    path: '/permission',
    route: permissionRouter,
  },
  {
    path: '/role',
    route: roleRoute,
  },
]

moduleRoutes.forEach(route => router.use(route.path, route.route))
export default router
