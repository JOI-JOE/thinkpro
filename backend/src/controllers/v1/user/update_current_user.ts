/**
 * Custom modules
 */
import { logger } from '@/lib/winston';
import { asyncHandler } from '@/middlewares/asyncHandler.middleware';
import { ConflictException, NotFoundException } from '@/utils/appError';
import { updateUserSchema } from '@/dtos/auth.dto';

/**
 * Models
 */
import User from '@/models/user.model';

/**
 * Types
 */
import type { Request, Response } from 'express';
import { HTTPSTATUS } from '@/config/http.config';

const updateCurrentUser = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const userId = req.userId;
    const { username, phoneNumber } = updateUserSchema.parse(req.body);

    const user = await User.findById(userId).select('+password -_v').exec();

    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (username) {
      const existingUser = await User.findOne({
        username,
        _id: { $ne: req.userId },
      });

      if (existingUser) {
        throw new ConflictException('Username already exists');
      }
    }

    if (username) user.username = username;
    if (phoneNumber) user.phoneNumber = phoneNumber;
    // if (password) user.password = password;

    await user.save();
    logger.info('User update successfully', user);

    res.status(HTTPSTATUS.OK).json({
      user,
    });
  },
);

export default updateCurrentUser;
