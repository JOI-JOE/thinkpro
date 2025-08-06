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
import { baseQuerySchema } from '@/dtos/baseQuery.dto';
import { BadRequestException } from '@/utils/appError';

/**
 * Types
 */

const getAllUser = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const result = baseQuerySchema.safeParse({ ...req.body });
    const total = await User.countDocuments();

    if (!result.success) {
      const firstError = result.error.issues[0];
      throw new BadRequestException(firstError.message);
    }

    const { limit, offset } = result.data;

    const users = await User.find()
      .select('-_v')
      .limit(limit)
      .skip(offset)
      .lean()
      .exec();

    res.status(HTTPSTATUS.OK).json({
      limit,
      offset,
      total,
      users,
    });
  },
);

export default getAllUser;
