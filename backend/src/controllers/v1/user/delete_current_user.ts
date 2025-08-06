/**
 * Custom modules
 */
import type { Request, Response } from 'express';
import { logger } from '@/lib/winston';
import { asyncHandler } from '@/middlewares/asyncHandler.middleware';

/**
 * Modules
 */
import User from '@/models/user.model';
import { HTTPSTATUS } from '@/config/http.config';

const deleteCurrentUser = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const userId = req.userId;

    await User.deleteOne({ _id: userId });
    logger.info('A user account has been deleted', userId);

    res.sendStatus(HTTPSTATUS.NO_CONTENT);
  },
);

export default deleteCurrentUser;
