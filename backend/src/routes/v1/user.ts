/**
 * Node Models
 */
import { Router } from 'express';

/**
 * Middlewares
 */
import authenticate from '@/middlewares/authenticate';
import authorize from '@/middlewares/authorize';
import { Permissions } from '@/enums/role.enum';

/**
 * Controllers
 */
import getCurrentUser from '@/controllers/v1/user/get_current_user';
import updateCurrentUser from '@/controllers/v1/user/update_current_user';
import deleteCurrentUser from '@/controllers/v1/user/delete_current_user';
import getAllUser from '@/controllers/v1/user/get_all_user';
import { query } from 'winston';
import getUser from '@/controllers/v1/user/get_user';

/**
 * Models
 */

const router = Router();

router.get(
  '/current',
  authenticate,
  authorize([Permissions.ADMIN]),
  getCurrentUser,
);

router.put(
  '/current',
  authenticate,
  authorize([Permissions.ADMIN, Permissions.USER, Permissions.STAFF]),
  updateCurrentUser,
);

router.delete(
  '/current',
  authenticate,
  authorize([Permissions.ADMIN]),
  deleteCurrentUser,
);

router.get('/', authenticate, authorize([Permissions.ADMIN]), getAllUser);

router.get('/:userId', authenticate, authorize([Permissions.ADMIN]), getUser);

export default router;
