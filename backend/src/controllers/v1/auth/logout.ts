/**
 * Node modules
 */
import { Request, Response } from 'express';

/**
 * Custom modules
 */
import { config } from '@/config';
import { logger } from '@/lib/winston';
import { asyncHandler } from '@/middlewares/asyncHandler.middleware';

/**
 * Custom models
 */
import { HTTPSTATUS } from '@/config/http.config';

/**
 * Models
 */
import Token from '@/models/token.model';

const logout = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const refreshToken = req.cookies.refreshToken as string;

    if (refreshToken) {
      await Token.deleteOne({ token: refreshToken });

      logger.info('User refresh token deleted successfully', {
        userId: req.userId,
        token: refreshToken,
      });
    }

    res.clearCookie('refreshToken', {
      httpOnly: true,
      secure: config.NODE_ENV === 'production',
      sameSite: 'strict',
    });

    res.sendStatus(204);

    logger.info('User logged out successfully', {
      userId: req.userId,
    });
  },
);

export default logout;
