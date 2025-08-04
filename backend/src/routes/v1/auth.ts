/**
 * Node modules
 */
import { Router } from 'express';

/**
 * Controllers
 */
import register from '@/controllers/v1/auth/register';
import login from '@/controllers/v1/auth/login';
import refreshToken from '@/controllers/v1/auth/refresh-token';
/**
 * Middlewares
 */

/**
 * Models
 */

const router = Router();

router.post('/register', register);

router.post('/login', login);

router.post('/refresh-token', refreshToken);

export default router;
