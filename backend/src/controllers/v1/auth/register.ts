/**
 * Custom modules
 */
import { generateAccessToken, generateRefreshToken } from '@/lib/jwt';
import { logger } from '@/lib/winston';
import { HTTPSTATUS } from '@/config/http.config';
import { getUsername } from '@/utils';
/**
 * Models
 */
import User from '@/models/user.model';
import Token from '@/models/token.model';

/**
 * Types
 */
import type { Request, Response } from 'express';
import { IUser } from '@/models/user.model';
import { config } from '@/config';
import { Permissions } from '@/enums/role.enum';
import { registerSchema } from '@/dtos/auth.dto';
import { asyncHandler } from '@/middlewares/asyncHandler.middleware';
import { ConflictException } from '@/utils/appError';

type UserData = Pick<IUser, 'email' | 'password' | 'role'>;

const register = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const { email, password, role } = registerSchema.parse({
      ...req.body,
    }) as UserData;

    if (
      role.includes(Permissions.ADMIN) &&
      !config.WHITELIST_ADMINS_MAIL.includes(email)
    ) {
      logger.warn(
        `[Register] Unauthorized admin registration attempt: ${email} is not in the whitelist.`,
      );

      throw new ConflictException('You cannot register as an admin');
    }

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      logger.warn(
        `[Register] Duplicate email attempt: ${email} already exists.`,
      );

      throw new ConflictException('Email already exists');
    }

    const username = getUsername();

    const newUser = await User.create({
      username,
      email,
      password,
      role,
    });

    // Generate access token and refresh token for new user
    const accessToken = generateAccessToken(newUser._id);
    const refreshToken = generateRefreshToken(newUser._id);

    // Store refresh token in db
    await Token.create({ token: refreshToken, userId: newUser._id });
    logger.info('Refresh token created for user', {
      userId: newUser._id,
      token: refreshToken,
    });

    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: config.NODE_ENV === 'production',
      sameSite: 'strict',
    });

    res.status(HTTPSTATUS.CREATED).json({
      user: {
        user: newUser.username,
        email: newUser.email,
        role: newUser.role,
      },
      accessToken,
    });

    logger.info('User registered successfully', {
      user: newUser.username,
      email: newUser.email,
      role: newUser.role,
    });
  },
);

export default register;
