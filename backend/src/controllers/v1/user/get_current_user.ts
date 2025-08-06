/**
 * Custom modules
 */
import type { Request, Response } from 'express';
import { logger } from '@/lib/winston';
import { HTTPSTATUS } from '@/config/http.config';
import { asyncHandler } from '@/middlewares/asyncHandler.middleware';

/**
 * Controllers
 */

/**
 * Models
 */
import User from '@/models/user.model';

/**
 * Types
 */

const getCurrentUser = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const userId = req.userId;

    const user = await User.findById(userId).select('-_v').lean().exec();

    res.status(HTTPSTATUS.OK).json({
      user,
    });
  },
);

export default getCurrentUser;
