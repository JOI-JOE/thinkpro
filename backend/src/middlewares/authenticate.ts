/**
 * Node modules
 */
import { JsonWebTokenError, TokenExpiredError } from 'jsonwebtoken';

/**
 * Custom modules
 */
import { verifyAccessToken } from '@/lib/jwt';
import { logger } from '@/lib/winston';
import { UnauthorizedException } from '@/utils/appError';

/**
 * Types
 */
import type { Request, Response, NextFunction } from 'express';
import type { Types } from 'mongoose';
import { asyncHandler } from './asyncHandler.middleware';

/**
 * @function authenticate
 * @description middleware to verify the user's access token from the Authorization header
 *              If the token is valid, the user's Id is attached to the request object
 *              Otherwise, it returns a appropriate error response
 * @param {Request} req - Express request object. Expects a Bearer token in the authorization header
 * @param {Response} res - Express response object used to send error response if authentication fails
 * @param {NextFunction} next - Express next function to pass control to the next middleware.
 * @returns {void}
 */

const authenticate = asyncHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const authHeader = req.headers.authorization;

    // If there's no Bearer token, response with 401 Unauthorized
    if (!authHeader?.startsWith('Bearer ')) {
      logger.error('Access denied, no token provided', {
        path: req.path,
        method: req.method,
        ip: req.ip,
        headers: req.headers,
        userAgent: req.get('User-Agent'),
      });

      throw new UnauthorizedException('Access denied, no token provided');
    }

    // Split out the token from the 'Bearer prefix'
    const [_, token] = authHeader.split(' '); // array destructing

    // Verify the token and extract the userId from the payload
    const jwtPayload = verifyAccessToken(token) as { userId: Types.ObjectId };

    // Attach the userId to the request object for later use
    req.userId = jwtPayload.userId;

    // Attach the userId to the request object for later use
    req.userId = jwtPayload.userId;

    return next();
  },
);

export default authenticate;
