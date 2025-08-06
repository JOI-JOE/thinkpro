/**
 * Node modules
 */
import { JsonWebTokenError, TokenExpiredError } from 'jsonwebtoken';
import type { Request, Response } from 'express';
import { Types } from 'mongoose';

/**
 * Custom modules
 */
import { logger } from '@/lib/winston';
import { asyncHandler } from '@/middlewares/asyncHandler.middleware';
import { UnauthorizedException } from '@/utils/appError';
import { generateAccessToken, verifyRefreshToken } from '@/lib/jwt';

/**
 * Models
 */
import Token from '@/models/token.model';
import { HTTPSTATUS } from '@/config/http.config';

/**
 * Types
 */

const refreshToken = asyncHandler(async (req: Request, res: Response) => {
  const refreshToken = req.cookies.refreshToken as string;

  const tokenExist = await Token.exists({ token: refreshToken });

  if (!tokenExist) {
    logger.error(`[Auth] Invalid refresh token attempt`, {
      message: 'Refresh token not found in database',
      token: refreshToken, // Nếu token không nhạy cảm, hoặc chỉ log một phần
      action: 'refresh_token',
    });

    throw new UnauthorizedException('Invalid refresh token');
  }

  // Verify refresh token
  const jwtPayload = verifyRefreshToken(refreshToken) as {
    userId: Types.ObjectId;
  };

  const accessToken = generateAccessToken(jwtPayload.userId);

  res.status(HTTPSTATUS.OK).json({
    accessToken,
  });
});

export default refreshToken;
