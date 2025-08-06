/**
 * Custom modules
 */
import { Permissions, PermissionType } from '@/enums/role.enum';
import { logger } from '@/lib/winston';
import { ForbiddenException, NotFoundException } from '@/utils/appError';

/**
 * Models
 */
import User from '@/models/user.model';

/**
 * Types
 */
import type { Request, Response, NextFunction } from 'express';
import { asyncHandler } from './asyncHandler.middleware';

const authorize = (roles: PermissionType[]) => {
  return asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const userId = req.userId;

      const user = await User.findById(userId).select('role').exec();

      if (!user) {
        logger.warn('User not found during authorization', { userId });
        throw new NotFoundException('User not found');
      }

      if (!roles.includes(user.role)) {
        logger.warn('Permission denied', {
          userId,
          role: user.role,
          required: roles,
        });
        throw new ForbiddenException('Access denied, insufficient permissions');
      }

      return next();
    },
  );
};

export default authorize;
