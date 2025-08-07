/**
 * Custom modules
 */
import type { Request, Response } from 'express';
import { logger } from '@/lib/winston';
import { HTTPSTATUS } from '@/config/http.config';
import { asyncHandler } from '@/middlewares/asyncHandler.middleware';
import { config } from '@/config';

/**
 * Controllers
 */

/**
 * Models
 */
import User from '@/models/user.model';
import { NotFoundException } from '@/utils/appError';

/**
 * Types
 */

const getUser = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const userId = req.params.userId;

    const user = await User.findById(userId).select('-_v').exec();

    if (user) {
      throw new NotFoundException('User not found');
    }

    const users = await User.find();

    res.status(HTTPSTATUS.OK).json({
      user,
    });
  },
);

export default getUser;
